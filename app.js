const express=require('express')
const dotenv=require('dotenv')
const connectDB = require('./app/config/db')
const router = require('./app/router/authRoutes')
const categoryRouter = require('./app/router/categoryRoutes')   
const taskRouter = require('./app/router/taskRoutes')
const labelRouter = require('./app/router/labelRoutes')
const reminderRouter = require('./app/router/reminderRoutes')
const reportRouter = require('./app/router/reportRoutes')
 
const app=express()

dotenv.config()
connectDB()

app.use(express.json({limit:'50mb',extended:true}))

app.use("/uploads",express.static('uploads'))

app.use('/api/auth',router)
app.use('/api',categoryRouter)
app.use('/api',taskRouter)
app.use('/api',labelRouter)
app.use('/api',reminderRouter)
app.use('/api',reportRouter)
 

app.listen(process.env.PORT,()=>{console.log("Server is running on port :",process.env.PORT)})