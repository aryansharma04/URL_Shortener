import express from 'express'
import { db } from '../db/index.js'
import { usersTable } from '../models/user.model.js'
import {signupPostRequestBodySchema, loginPostRequestBodySchema} from '../validation/request.validation.js'
import { error } from 'console';
import { hashPasswordWithSalt } from '../utils/hash.js';
import {getUserByEmail} from '../services/user.service.js';
import {createUserToken} from '../utils/token.js'



const router = express.Router();

router.post('/signup', async(req,res)=>{
    //const { firstname, lastname, email, password } = req.body;

    //if(!firstname)return res.status(400).json({error: `firstname is required`});  //its a manual way of validation

    //validation using zod
    const validationResult = await signupPostRequestBodySchema.safeParseAsync(req.body);

    if(validationResult.error){
        return res.status(400).json({ error : validationResult.error.format()}) 
    }

    //if validation is passed, need to access the firstname, lastname

    const { firstname, lastname, email, password } = validationResult.data;

    // const [existingUser] = await db
    // .select({
    //     id: usersTable.id,//error
    // })
    // .from(usersTable)
    // .where(eq(usersTable.email, email));

    const existingUser = await getUserByEmail(email)

    if(existingUser){
        return res.status(400).json({error:`User with email ${email} already exists!`});
    }
    // const salt = randomBytes(256).toString('hex');
    // const hashedPassword = createHmac('sha256',salt).update(password).digest('hex');

    const {salt, password:hashedPassword} = hashPasswordWithSalt(password); 

    const [user] = await db.insert(usersTable).values({
        email,
        firstname,
        lastname,
        salt,
        password: hashedPassword
    }).returning({ id: usersTable.id });

    return res.status(201).json({data: {userId: user.id}})

});

router.post('/login',async(req,res)=>{
    const validationResult = await loginPostRequestBodySchema.safeParseAsync(req.body) 

    if(validationResult.error){
        return res.status(400).json({error: validationResult.error});
    }

    const {email, password} = validationResult.data;

    const user = await getUserByEmail(email);

    if(!user){
        return res.status(404).json({error: `User with email ${user} doesn't exists`});
    }

    const {password:hashedPassword} = hashPasswordWithSalt(password, user.salt)


    //validating for incorrect password
    if(user.password!== hashedPassword){
        return res.status(400).json({error: 'Invalid password'});
    }

    //const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET)

    const token = await createUserToken({ id: user.id });

    return res.json({token});
})

export default router;