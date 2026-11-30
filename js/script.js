// LOW BATTERY
// CCT360 Project 3 by Tony Ren

// ELEMENTS
let scenes = document.getElementsByClassName("scene");
let startBtn = document.querySelector("#startBtn");
let batteryFill = document.querySelector("#battery-fill");
let batteryText = document.querySelector("#battery-text");
let batteryStatus = document.querySelector("#battery-status");

// VARIABLES
let currentScene = 0; // 0 = intro, 1 = Monday ... 5 = rest
let battery = 100;

// how much battery drains every tick (10 ticks a second), one number per scene
// intro and rest don't drain. each day of the week drains faster than the last.
let drainRates = [0, 0.1, 0.2, 0.3, 0.45, 0];

// staying still recharges you
let resting = false;
let idleTimer;
let restDelay = 5000; // how long (ms) you have to do nothing before you start recharging

// FUNCTIONS

// show one scene and hide the rest
function showScene(number) {
  for (let i = 0; i < scenes.length; i++) {
    scenes[i].className = "scene";
  }
  scenes[number].className = "scene active";
  currentScene = number;

  // the week scenes (1 to 4) start the idle timer straight away
  if (currentScene >= 1 && currentScene <= 4) {
    resetIdleTimer();
  }
}

function startWeek() {
  showScene(1);
  setInterval(tick, 100); // run tick() 10 times a second
}

// runs 10 times a second: drain the battery, or charge it if you're resting
function tick() {
  if (resting) {
    battery = battery + 1;

    // fully charged: you made it through this day
    if (battery >= 100) {
      battery = 100;
      finishResting();
    }
  } else {
    battery = battery - drainRates[currentScene];
  }

  if (battery < 0) {
    battery = 0;
  }

  updateBattery();
}

// start (or restart) the countdown to resting
function resetIdleTimer() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(startResting, restDelay);
}

// you did nothing for 5 seconds
function startResting() {
  resting = true;
  batteryStatus.textContent = "recharging...";
}

// fully charged: stop resting and move to the next scene
function finishResting() {
  resting = false;
  batteryStatus.textContent = "";
  showScene(currentScene + 1);
}

// make the battery in the corner match the battery variable
function updateBattery() {
  batteryFill.style.width = battery + "%";
  batteryText.textContent = Math.round(battery) + "%";

  // green, then yellow, then red
  if (battery > 50) {
    batteryFill.style.backgroundColor = "#4cd964";
  } else if (battery > 20) {
    batteryFill.style.backgroundColor = "#ffcc00";
  } else {
    batteryFill.style.backgroundColor = "#ff3b30";
  }
}

// EVERY input goes through this function and costs battery
function userDidSomething(event) {
  // the intro and the rest scene are free
  if (currentScene == 0 || currentScene == 5) {
    return;
  }

  // different actions cost different amounts
  let cost = 0;
  if (event.type == "click" || event.type == "touchstart") {
    cost = 4;
  } else if (event.type == "keydown") {
    cost = 1;
  } else if (event.type == "wheel") {
    cost = 0.5;
  } else if (event.type == "mousemove") {
    cost = 0.05; // tiny, but mousemove fires a LOT
  }

  battery = battery - cost;
  if (battery < 0) {
    battery = 0;
  }
  updateBattery();

  // doing anything stops you resting and restarts the countdown
  resting = false;
  batteryStatus.textContent = "";
  resetIdleTimer();
}

// EVENT LISTENERS
startBtn.addEventListener("click", startWeek);
document.addEventListener("click", userDidSomething);
document.addEventListener("keydown", userDidSomething);
document.addEventListener("wheel", userDidSomething);
document.addEventListener("mousemove", userDidSomething);
document.addEventListener("touchstart", userDidSomething);
