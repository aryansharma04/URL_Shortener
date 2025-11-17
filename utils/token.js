import jwt from 'jsonwebtoken'
import {userTokenSchema} from '../validation/token.validation.js'

const JWT_SECRET = process.env.JWT_SECRET;

export async function createUserToken(payload){
    const validationResult = await userTokenSchema.safeParseAsync(payload);

    if(validationResult.error){
        throw new Error(validationResult.console.error);
        const payloadValidatedData = validationResult.data
    }
    const token = jwt.sign(payload, JWT_SECRET);
    return token;

}

export function validateUserToken(token){
    try{
        const payload = jwt.verify(token, JWT_SECRET);
        return payload;
    }
    catch(error){
        return null;  //if validation falls it throws an error
    }
}