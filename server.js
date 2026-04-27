import express from "express"
import fs from "fs"
import crypto from "crypto"

const app = express()

app.use(express.json())

app.post("/tracker", (req, res) => {
    const income = parseInt(req.query.income)
    const expense = parseInt(req.query.expense)
    const { title, description } = req.body
    
    if(isNaN(income) && isNaN(expense)){
        return res.status(400).json({message: "Bad request"})
    }

    if(!fs.existsSync("db.json")){
        fs.writeFileSync("db.json", "[]")
    }

    const tracker = JSON.parse(fs.readFileSync("db.json", "utf-8"))
    
    if(!isNaN(income)){
        const track = {
            id: crypto.randomBytes(5).toString("hex"),
            title,
            description,
            type: "income",
            amount: income,
            date: new Date().toISOString()
        }

        tracker.push(track)
    }

    if(!isNaN(expense)){
        const track = {
            id: crypto.randomBytes(5).toString("hex"),
            title,
            description,
            type: "expense",
            amount: expense,
            date: new Date().toISOString()
        }

        tracker.push(track)
    }

    fs.writeFileSync("db.json", JSON.stringify(tracker, null, 2))

    return res.json("transication log has been entered")
})

app.get("/tracker/view", (req, res) => {
    const { type } = req.query

    const tracks = JSON.parse(fs.readFileSync("db.json", "utf-8"))

    if (!type) {
        return res.json(tracks)
    }

    if(type === "income"){
        const track = tracks.filter((t) => t.type === "income")       

        return res.json(track)
    }

    if(type === "expense"){
        const track = tracks.filter((t) => t.type === "expense")       

        return res.json(track)
    }

    if(type === "balance"){
        const income = tracks.filter((t) => t.type === "income")  
        
        const expense = tracks.filter((t) => t.type === "expense")  

        const totalIncome = income.reduce((sum,i) => sum + i.amount, 0)

        const totalExpense = expense.reduce((sum,e) => sum + e.amount, 0)

        const balance = totalIncome - totalExpense

        return res.json({message: `The balance is ${balance}`})
    }

    return res.status(400).json({ message: "Invalid type" })
})

app.listen(3000, () => {
    console.log("server is running")    
})