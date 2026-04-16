require("dotenv").config();
const app = require("./src/app");
const { createServer } = require("http");
const { Server } = require("socket.io");
const generateResponse = require("./src/service/ai.service");

const httpServer = createServer(app);
// io= server........ socket=single user
const io = new Server(httpServer, {
  cors:{
    origin:"http://localhost:5173"
  }
});

const chatHistory = [];

// built-in event => connection, disconnect

io.on("connection", (socket) => {
  console.log("A user connected.");
  // on=listener
  socket.on("disconnect", () => {
    console.log("A user disconnected.");
  });
  // custom event

  socket.on("ai-message", async (data) => {
    console.log("Received AI message:", data);

    chatHistory.push({
      role: "user",
      parts: [{ text: data }],
    });

    const response = await generateResponse(chatHistory);
    
    chatHistory.push({
      role: "model",
      parts: [{ text:response}]
    })

    //emit= event fire krna
    socket.emit("ai-message-response", response);
  });
});

httpServer.listen(3000, () => {
  console.log("Server is running on port 3000");
});
