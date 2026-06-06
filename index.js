const mineflayer = require('mineflayer')
const fs = require('fs');
const { keep_alive } = require("./keep_alive");

process.on('uncaughtException', function(err) {
  console.log('Uncaught exception:', err.message);
  console.log('Reconnecting in 5 seconds...');
  setTimeout(createBot, 5000);
});

keep_alive();

let rawdata = fs.readFileSync('config.json');
let data = JSON.parse(rawdata);
var lasttime = -1;
var moving = 0;
var connected = 0;
var actions = [ 'forward', 'back', 'left', 'right']
var lastaction;
var pi = 3.14159;
var moveinterval = 2; // 2 second movement interval
var maxrandom = 5; // 0-5 seconds added to movement interval (randomly)
var host = data["ip"];
var port = parseInt(data["port"]) || 25565;
var username = data["name"]

function createBot() {
  var bot = mineflayer.createBot({
    host: host,
    port: port,
    username: username,
    auth: 'offline',
    version: '1.21.11'
  });

  function getRandomArbitrary(min, max) {
    return Math.random() * (max - min) + min;
  }

  bot.on('login', function() {
    console.log("Logged In");
  });

  bot.on('time', function() {
    if (connected < 1) {
      return;
    }
    if (lasttime < 0) {
      lasttime = bot.time.age;
    } else {
      var randomadd = Math.random() * maxrandom * 20;
      var interval = moveinterval * 20 + randomadd;
      if (bot.time.age - lasttime > interval) {
        if (moving == 1) {
          bot.setControlState(lastaction, false);
          moving = 0;
          lasttime = bot.time.age;
        } else {
          var yaw = Math.random() * pi - (0.5 * pi);
          var pitch = Math.random() * pi - (0.5 * pi);
          bot.look(yaw, pitch, false);
          lastaction = actions[Math.floor(Math.random() * actions.length)];
          bot.setControlState(lastaction, true);
          moving = 1;
          lasttime = bot.time.age;
          bot.activateItem();
        }
      }
    }
  });

  bot.on('spawn', function() {
    connected = 1;
  });

  bot.on('error', function(err) {
    console.log('Bot error:', err.message);
    connected = 0;
    lasttime = -1;
    moving = 0;
  });

  bot.on('kicked', function(reason) {
    console.log('Bot kicked:', reason);
  });

  bot.on('end', function(reason) {
    console.log('Bot disconnected, reason:', reason, '— reconnecting in 5 seconds...');
    connected = 0;
    lasttime = -1;
    moving = 0;
    setTimeout(createBot, 5000);
  });
}

createBot();
