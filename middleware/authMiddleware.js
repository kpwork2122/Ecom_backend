import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

//protected Route

export const protect = (req,res, next) => {
    try{
        const authHeader = req.headers.authorization;

        if(!authHeader || !authHeader.startsWith("Bearer")) {
            return res.status(401).json({message:"No token, Access denied!"})
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    }catch(err){
        res.status(401).json({message:"Invalid or expired token"})
    }
}

//Admin route - must be logged in as admin
export const adminOnly = (req,res,next) => {
    if(!req.user.isAdmin){
        return res.status(403).json({message:"Access denied, Admins only!"})
    }
    next();
}