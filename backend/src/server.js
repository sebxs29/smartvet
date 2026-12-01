//Requerir módulos
import express from "express"
import dotenv from "dotenv"
import cors from 'cors'


import routerVeterinarios from "./routers/veterinario_routes.js"


// Inicializaciones
const app = express()

// Configuraciones
dotenv.config()



//Middlewares
app.use(express.json())
app.use(cors())




// Variables globales
console.log(process.env.PORT)
app.set("port", process.env.PORT || 5000)





// Rutas
app.get("/",(req,res)=>res.status(200).json({msg:"Bienvenido a la API de veterinarios"}))
    
app.use("/api",routerVeterinarios)




// Exportar la instancia de express por medio de app
export default app
