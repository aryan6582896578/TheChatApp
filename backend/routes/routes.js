import auth from "./auth.js"
import server from "./server.js"
import user from "./user.js"
export function routesv1(app,io,upload,redisClient){

    app.use('/api/auth',auth(io,upload,redisClient))
    app.use('/api/user',user(io,upload,redisClient))
    app.use('/api/server',server(io,upload,redisClient))
    // app.use('/v2/@me',user(app,io,upload,redisClient))
    
    // app.use('/v2/s',serverV2(app,io,upload,redisClient))

    // app.use("/api/v1",v1Router);

}