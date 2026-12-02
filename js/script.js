// LOW BATTERY
// CCT360 Project 3 by Tony Ren

// ELEMENTS
// grabbing everything from the html first so i can use it later (class 3)
// querySelector gets ONE thing, getElementsByClassName gets a list of all of them
let scenes = document.getElementsByClassName("scene");
let scenesBox = document.querySelector("#scenes");
let startBtn = document.querySelector("#startBtn");
let againBtn = document.querySelector("#againBtn");
let days = document.getElementsByClassName("day");
let batteryFill = document.querySelector("#battery-fill");
let batteryText = document.querySelector("#battery-text");
let batteryStatus = document.querySelector("#battery-status");
let popupBox = document.querySelector("#popups");
let hum = document.querySelector("#hum");
let ping = document.querySelector("#ping");
let calm = document.querySelector("#calm");
let muteBtn = document.querySelector("#muteBtn");
let volumeSlider = document.querySelector("#volume");

// VARIABLES
let currentScene = 0; // 0 = intro, 1 = Monday ... 5 = rest
let battery = 100; // the most important variable lol. basically everything on the page reads this one number

// how much battery drains every tick (10 ticks a second), one number per scene
// intro and rest don't drain. each day of the week drains faster than the last.
let drainRates = [0, 0.1, 0.2, 0.3, 0.45, 0];
// note to self: drainRates[currentScene] gives the number for whatever day it is
// so if i want friday to be harder i just change the 0.3

// staying still recharges you
let resting = false;
let idleTimer; // this holds the id that setTimeout gives back, so i can cancel it later with clearTimeout
let muted = false;
let typed = ""; // the letters the user has typed, to check for "sleep"
let restDelay = 5000; // how long (ms) you have to do nothing before you start recharging

// NOTIFICATIONS
// chance of a new notification every second, one number per scene
let popupChances = [0, 0.15, 0.35, 0.55, 0.7, 0];

// what the notifications say, one list per scene
// this is an array of arrays. messages[2] is all of wednesday's messages
let messages = [
  [],
  ["Reminder: lecture in 10 min", "Club meeting moved to 5:30", "New announcement on Quercus", "Can anyone cover my shift?"],
  ["Quiz closes at 11:59 PM", "3 new emails", "Midterm room changed", "Did you do the readings?", "Lab due tonight"],
  ["Group chat (147)", "can someone just start the doc", "@everyone meeting in 5", "who's presenting??", "Group chat (148)"],
  ["Still up?", "Screen time: 9h 12m", "Alarm set for 7:00 AM", "One more episode?", "Battery low"],
  []
];

// FUNCTIONS

// show one scene and hide the rest
function showScene(number) {
  // same idea as the button example from class 9: loop through all of them and reset them
  // className replaces ALL the classes on it, so this hides every scene
  for (let i = 0; i < scenes.length; i++) {
    scenes[i].className = "scene";
  }
  scenes[number].className = "scene active"; // then turn on just the one i want (the css fades it in)
  currentScene = number;

  // update the days at the bottom (Mon is scene 1, Wed is scene 2...)
  for (let i = 0; i < days.length; i++) {
    let dayScene = i + 1; // +1 because the days list starts at 0 but monday is scene 1
    if (dayScene < currentScene) {
      days[i].className = "day done";
    } else if (dayScene == currentScene) {
      days[i].className = "day now";
    } else {
      days[i].className = "day";
    }
  }

  // new scene, clear the old notifications and typed letters
  popupBox.innerHTML = "";
  typed = "";

  // the rest scene: fully charged, nothing drains, nothing to wait for
  if (currentScene == 5) {
    battery = 100;
    resting = false;
    batteryStatus.textContent = "";
    clearTimeout(idleTimer);
    updateBattery();

    // the stressful hum stops and the calm music starts
    hum.pause();
    calm.currentTime = 0;
    calm.play();
  }

  // the week scenes (1 to 4) start the idle timer straight away
  if (currentScene >= 1 && currentScene <= 4) {
    resetIdleTimer();
  }
}

function startWeek() {
  // blur() takes the keyboard focus off the button. without this the hidden start button
  // still had focus, so typing "sleep" got ignored and pressing space would start the week AGAIN
  startBtn.blur();

  // browsers only allow sound after a click, so the start button starts the hum
  hum.volume = 0;
  hum.play();

  showScene(1);
  // setInterval = keep doing this forever. setTimeout = do it once later (both from class 9)
  // 100 is milliseconds, so 100ms = 10 times a second
  setInterval(tick, 100); // run tick() 10 times a second
  setInterval(maybeShowPopup, 1000); // maybe add a notification every second
}

// from the rest scene, go back to Monday
// IMPORTANT: don't call startWeek() again here. that makes a second setInterval
// and the battery drains twice as fast (the intervals from the first time are still running)
function runAgain() {
  againBtn.blur(); // same focus thing as the start button
  calm.pause();
  hum.play();
  battery = 100;
  showScene(1);
}

// runs 10 times a second: drain the battery, or charge it if you're resting
// tick changes the number, updateBattery draws it. keeping those separate made adding stuff later way easier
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
// how this works: i never actually check if the user is
// still. every time they do something, this cancels the
// old countdown and starts a new one. so if the countdown
// ever finishes, it means they did nothing for 5 seconds
function resetIdleTimer() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(startResting, restDelay);
}

// you did nothing for 5 seconds
function startResting() {
  resting = true;
  batteryStatus.textContent = "recharging...";
  popupBox.innerHTML = ""; // resting means the notifications go quiet
}

// fully charged: stop resting and move to the next scene
function finishResting() {
  resting = false;
  batteryStatus.textContent = "";
  showScene(currentScene + 1);
}

// make the battery in the corner match the battery variable
function updateBattery() {
  batteryFill.style.width = battery + "%"; // adding "%" turns the number into a string css understands
  batteryText.textContent = Math.round(battery) + "%";

  // green, then yellow, then red
  if (battery > 50) {
    batteryFill.style.backgroundColor = "#4cd964";
  } else if (battery > 20) {
    batteryFill.style.backgroundColor = "#ffcc00";
  } else {
    batteryFill.style.backgroundColor = "#ff3b30";
  }

  // less battery = the whole week loses its colour and gets darker
  // e.g. 40% battery -> saturate(40%) brightness(76%)
  // brightness starts at 60 so it never gets so dark you can't read it
  let brightness = 60 + battery * 0.4;
  scenesBox.style.filter = "saturate(" + battery + "%) brightness(" + brightness + "%)";

  // the hum gets louder as the battery drops
  applyVolume();

  // give the body ONE state class so the CSS knows how to look
  // the order matters here!! resting is checked before dead, so if you hit 0% and then stop moving
  // the black screen goes away and you see yourself recharging
  if (currentScene == 5) {
    document.body.className = "calm";
  } else if (resting) {
    document.body.className = "resting";
  } else if (battery == 0) {
    document.body.className = "dead";
  } else if (battery < 25) {
    document.body.className = "low";
  } else {
    document.body.className = "";
  }
}

// set the volume of all three sounds from the slider and the mute button
function applyVolume() {
  // Number() because the slider value comes back as a string like "0.8"
  let master = Number(volumeSlider.value); // the slider gives 0 to 1
  if (muted) {
    master = 0;
  }

  // same idea as the wind speed -> volume example from class 8, but with battery instead of wind
  // less battery = louder hum (volume has to be between 0 and 1)
  // e.g. 30% battery with the slider at 0.8 -> 0.7 * 0.8 = 0.56
  hum.volume = (100 - battery) / 100 * master;
  ping.volume = master;
  calm.volume = master;
}

// the mute button switches the sound off and on
function toggleMute() {
  if (muted) {
    muted = false;
    muteBtn.textContent = "Sound on";
  } else {
    muted = true;
    muteBtn.textContent = "Sound off";
  }
  applyVolume();
}

// runs every second: roll a random number to decide if a notification shows up
function maybeShowPopup() {
  // no notifications while resting, at 0%, or if the screen is already full
  if (resting || battery == 0 || popupBox.children.length >= 10) {
    return;
  }

  // e.g. on Friday the chance is 0.55, so about every other second
  // Math.random() gives a number between 0 and 1, so this is basically rolling a dice
  if (Math.random() < popupChances[currentScene]) {
    makePopup();
  }
}

// build a notification and put it somewhere random on the screen
function makePopup() {
  let list = messages[currentScene];
  let randomIndex = Math.floor(Math.random() * list.length); // Math.floor rounds down so it's a real position in the list

  // making a new element from scratch (createElement slide from class 9)
  let popup = document.createElement("div");
  popup.className = "popup";
  popup.innerHTML = list[randomIndex];

  // random spot (in %) so it works on any screen size
  // on a phone the notification is 80% wide, so it can only move 10% sideways
  let maxLeft = 70;
  if (window.innerWidth < 700) {
    maxLeft = 10;
  }
  popup.style.left = Math.random() * maxLeft + "%";
  popup.style.top = Math.random() * 70 + 10 + "%";

  popup.addEventListener("click", closePopup);
  popupBox.appendChild(popup);

  // play the ping from the start every time
  ping.currentTime = 0; // rewind first, otherwise if two pop up close together the second one doesn't make a sound
  ping.play();
}

// clicking a notification gets rid of it (but the click still costs battery)
function closePopup(event) {
  event.target.remove(); // event.target = the exact thing that got clicked
}

// EVERY input goes through this function and costs battery
function userDidSomething(event) {
  // the intro and the rest scene are free
  if (currentScene == 0 || currentScene == 5) {
    return;
  }

  // clicking or moving over the buttons and the volume slider is free too
  // (but keys still count, otherwise typing "sleep" wouldn't work if a button has focus)
  if (event.type != "keydown" && (event.target.tagName == "BUTTON" || event.target.tagName == "INPUT")) {
    return;
  }

  // || means "or". return just leaves the function early so nothing below runs

  // different actions cost different amounts
  // event.type tells me what kind of event it was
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

  // typing "sleep" anywhere in the week skips straight to the rest scene
  if (event.type == "keydown") {
    typed = typed + event.key.toLowerCase(); // toLowerCase so SLEEP and Sleep work too

    // includes() checks if "sleep" is anywhere in the string, so typos before it don't matter
    if (typed.includes("sleep")) {
      showScene(5);
      return;
    }
  }

  // doing anything stops you resting and restarts the countdown
  resting = false;
  batteryStatus.textContent = "";
  resetIdleTimer();
}

// EVENT LISTENERS
// all 5 of the document ones go to the same function, so every input is handled in one place
startBtn.addEventListener("click", startWeek);
againBtn.addEventListener("click", runAgain);
muteBtn.addEventListener("click", toggleMute);
volumeSlider.addEventListener("input", applyVolume); // "input" fires while you drag, "change" only when you let go
document.addEventListener("click", userDidSomething);
document.addEventListener("keydown", userDidSomething);
document.addEventListener("wheel", userDidSomething);
document.addEventListener("mousemove", userDidSomething);
document.addEventListener("touchstart", userDidSomething);
