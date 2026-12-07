import express from "express";
import auth from "./auth.js"
import serverV2 from "./v2/server.js"
import user from "./v2/user.js"
export function routesv1(app,io,upload,redisClient){

    app.use('/api/auth',auth(app,io,upload,redisClient))
    
    app.use('/v2/@me',user(app,io,upload,redisClient))
    
    app.use('/v2/s',serverV2(app,io,upload,redisClient))

    // app.use("/api/v1",v1Router);

}