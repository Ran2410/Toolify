import jwt from "jsonwebtoken";
import dotenv from "dotenv";

const authuser = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        if (!authHeader) {
            return res.status(401).json({ message: "Authorization header missing" });
        }

        const token = authHeader.split(' ')[1];

        if(!token) {
            return res.status(401).json({ message: "No token provided" });
        }

        const token_decode = jwt.verify(token, process.env.JWT_SECRET);
        req.user = token_decode;
        next();
    } catch (error) {
        console.log("Auth error:", error.message);
        return res.status(401).json({ message: "Unauthorized access" });
    }
}

export default authuser;