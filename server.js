const http = require('http');
const fs = require('fs');
const WebSocket = require('ws');

const { SerialPort } =
require('serialport');

const { ReadlineParser } =
require('@serialport/parser-readline');

// =====================================
// HTTP SERVER
// =====================================

const server = http.createServer(
(req,res)=>{

  fs.readFile(
    'index.html',
    (err,data)=>{

      res.writeHead(200,{
        'Content-Type':'text/html'
      });

      res.end(data);
    }
  );
});

// =====================================
// WEBSOCKET SERVER
// =====================================

const wss =
new WebSocket.Server({ server });

wss.on('connection',(ws)=>{

  console.log(
    'Browser Connected'
  );
});

// =====================================
// ESP32 SERIAL
// =====================================

const port = new SerialPort({

  // ⚠ 改成你的ESP32接收端COM口
  path:'COM4',

  baudRate:115200
});

// =====================================
// SERIAL PARSER
// =====================================

const parser = port.pipe(

  new ReadlineParser({
    delimiter:'\n'
  })
);

// =====================================
// RECEIVE ESP32 DATA
// =====================================

parser.on('data',(line)=>{

  const msg = line.trim();

  console.log('ESP32:',msg);

  // =====================================
  // LEFT
  // =====================================

  if(msg.includes('LEFT')){

    wss.clients.forEach((client)=>{

      if(client.readyState
         === WebSocket.OPEN){

        client.send(
          JSON.stringify({
            action:'LEFT'
          })
        );
      }
    });
  }

  // =====================================
  // RIGHT
  // =====================================

  if(msg.includes('RIGHT')){

    wss.clients.forEach((client)=>{

      if(client.readyState
         === WebSocket.OPEN){

        client.send(
          JSON.stringify({
            action:'RIGHT'
          })
        );
      }
    });
  }
});

// =====================================
// START SERVER
// =====================================

server.listen(3000,()=>{

  console.log('================');

  console.log(
    'Server Running'
  );

  console.log(
    'http://localhost:3000'
  );

  console.log('================');
});