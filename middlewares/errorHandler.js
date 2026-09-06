import { MSG_ERROR } from "../constants.js"
import { logger } from "../utils/logger.js"

// error handler is identified by number of params 
// if it has 4 params then it is considered as Error Handler otherwise standard handler
export const errorHandler = (err, req, res, next) => {
    try {
        logger.error(`[RESPONSE] ${new Date().toLocaleString()} :: ${err?.statusCode} :: ${req.method} :: ${req.url} :: ${err.message}`)
    } catch (error) {
        console.log('Error occured while logging.')
    }
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || MSG_ERROR.SERVER,
        ...(process.env.IS_DEV && err.stack && { stack: err.stack })
    })
}


/*------------------------------------------------------------------------------------------- 
NOTES: 
    1. ... => spread operator
    2. 
        const obj1 = { name: "Alice" };
        const obj2 = { age: 30 };
        const result = { ...obj1, ...obj2 };
    3. When spread operator used over nested object/array
        const original = {
            name: "John",
            address: {
            city: "Delhi"
            }
        };
        const copy = { ...original };
        copy.address.city = "Mumbai";
        console.log(original.address.city); // ❗ "Mumbai"
    4. Can be used for strings
        const a = [1, 2];
        const b = "hello";
        const combined = [...a, ...b];
        console.log(combined); // [1, 2, 'h', 'e', 'l', 'l', 'o']
*/