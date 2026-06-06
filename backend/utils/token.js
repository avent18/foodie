import jwt from 'jsonwebtoken';

export const generateToken = async(userId) =>{
    try {
      const token = jwt.sign({id:userId}, process.env.JWT_SECRET, {expiresIn:"1d"});
      return token;
    } catch (error) {
      throw new Error(error.message);
    }
}
