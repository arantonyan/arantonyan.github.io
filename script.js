const canvas = document.querySelector("canvas");
const context = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const backgroundImg = document.createElement("img");
backgroundImg.src = "source/backgroundImage.jpg";

const heroImg = document.createElement("img");
heroImg.src = "source/Ninja.png";

const starImg = document.createElement("img");
starImg.src = "source/star.png";

const rabbitImg = document.createElement("img");
rabbitImg.src = "source/rabbit.png";

const rabbitstarImg = document.createElement("img");
rabbitstarImg.src = "source/laser_shot.png";

const audio = document.createElement("audio");
audio.src = "source/star.mp3";

const backAudio = document.createElement("audio");
backAudio.src = "source/audio.mp3";

const rabbitAudio = document.createElement("audio");
rabbitAudio.src = "source/Toasty!.mp3";

const heroAudio = document.createElement("audio");
heroAudio.src = "source/finish-him.mp3";

const laserAudio = document.createElement("audio");
laserAudio.src = "source/laser_gun.mp3";

const boomAudio = document.createElement("audio");
boomAudio.src = "source/boom.mp3";

let data = {
  hero: {
    xDelta: 0,
    yDelta: 0,
    x: 10,
    y: canvas.height - 300,
    width: 300,
    height: 300,
    gravity: 1.5,
    jumpForce: -33,
    isJumping: false,
  },
  rabbit: {
    xDelta: 0,
    yDelta: 0,
    x: canvas.width - 310,
    y: canvas.height - 310,
    width: 310,
    height: 310,
    gravity: 1.5,
    jumpForce: -33,
    isJumping: false,
  },
  bullets: [],
  rabbitBullets: [],
  score: { hero: 0, rabbit: 0 },
};

function update() {
  // Շարժում
  // --- ՀԵՐՈՍԻ ՖԻԶԻԿԱ ---
  data.hero.x += data.hero.xDelta;
  data.hero.yDelta += data.hero.gravity;
  data.hero.y += data.hero.yDelta;

  let heroFloor = canvas.height - data.hero.height;
  if (data.hero.y > heroFloor) {
    data.hero.y = heroFloor;
    data.hero.yDelta = 0;
    data.hero.isJumping = false;
  }

  // --- ՆԱՊԱՍՏԱԿԻ ՖԻԶԻԿԱ ---
  data.rabbit.x += data.rabbit.xDelta;
  data.rabbit.yDelta += data.rabbit.gravity;
  data.rabbit.y += data.rabbit.yDelta;

  let rabbitFloor = canvas.height - data.rabbit.height;
  if (data.rabbit.y > rabbitFloor) {
    data.rabbit.y = rabbitFloor;
    data.rabbit.yDelta = 0;
    data.rabbit.isJumping = false;
  }

  // Հերոսի փամփուշտների շարժ և բախում նապաստակի հետ
  data.bullets.forEach(function (bullet) {
    bullet.x += bullet.xDelta;
    if (intersect(data.rabbit, bullet)) {
      heroAudio.currentTime = 0;
      heroAudio.play();
      data.score.hero++;
      bullet.deleteMe = true;
    }
  });

  // Նապաստակի փամփուշտների շարժ և բախում հերոսի հետ
  data.rabbitBullets.forEach(function (rBullet) {
    rBullet.x += rBullet.xDelta;
    if (intersect(data.hero, rBullet)) {
      rabbitAudio.currentTime = 0;
      rabbitAudio.play();
      data.score.rabbit++;
      rBullet.deleteMe = true;
    }
  });

  // Ստուգում ենք փամփուշտների միմիյանց հպումը
  data.bullets.forEach(function (bullet) {
    data.rabbitBullets.forEach(function (rbullet) {
      if (intersect(bullet, rbullet)) {
        boomAudio.currentTime = 0;
        boomAudio.play();
        bullet.deleteMe = true;
        rbullet.deleteMe = true;
      }
    });
  });

  // Մաքրում ենք ջնջված փամփուշտները
  data.bullets = data.bullets.filter((b) => !b.deleteMe && b.x < canvas.width);
  data.rabbitBullets = data.rabbitBullets.filter(
    (rb) => !rb.deleteMe && rb.x > 0,
  );

  // Պատերի սահմանափակում (Hero-ի և Rabbit-ի համար)
  checkBoundariesNinja(data.hero);
  checkBoundariesRabbit(data.rabbit);

  checkhero(data.hero, data.rabbit);
}

function checkBoundariesNinja(obj) {
  if (obj.x < 0 || obj.x + obj.width > canvas.width / 2) obj.x -= obj.xDelta;
  if (obj.y < 0 || obj.y + obj.height > canvas.height) obj.y -= obj.yDelta;
}

function checkBoundariesRabbit(obj) {
  if (obj.x < 0 || obj.x < canvas.width / 2 || obj.x + obj.width > canvas.width)
    obj.x -= obj.xDelta;
  if (obj.y < 0 || obj.y + obj.height > canvas.height) obj.y -= obj.yDelta;
}

function checkhero(obj1, obj2) {
  if (obj1.x >= obj2.x - obj1.width + 70) {
    obj1.x -= obj1.xDelta;
    obj2.x -= obj2.xDelta;
  }
}

function draw() {
  context.drawImage(backgroundImg, 0, 0, canvas.width, canvas.height);
  context.drawImage(
    heroImg,
    data.hero.x,
    data.hero.y,
    data.hero.width,
    data.hero.height,
  );
  context.drawImage(
    rabbitImg,
    data.rabbit.x,
    data.rabbit.y,
    data.rabbit.width,
    data.rabbit.height,
  );

  // Նկարում ենք հերոսի աստղերը
  data.bullets.forEach((b) =>
    context.drawImage(starImg, b.x, b.y, b.width, b.height),
  );

  // Նկարում ենք նապաստակի փամփուշտները
  data.rabbitBullets.forEach((rb) =>
    context.drawImage(rabbitstarImg, rb.x, rb.y, rb.width, rb.height),
  );

  context.fillStyle = "yellow";
  context.font = "60px Arial";
  context.fillText("Ninja Score " + data.score.hero, 50, 70);
  context.fillStyle = "orange";
  context.fillText("Rabbit Score " + data.score.rabbit, canvas.width - 550, 70);
  context.fillStyle = "white";
  context.font = "bold 25px Arial";
  context.fillText("Jump (W)", 150, 130);
  context.fillText("<-- (A)                          (D) -->", 50, 180);
  context.fillText("Shoot (Space)", 130, 230);
  context.fillText("Jump (ArrowUp)", canvas.width - 440, 130);
  context.fillText(
    "<-- (ArrowLeft)                                  (ArrowRight) -->",
    canvas.width - 630,
    180,
  );
  context.fillText("Shoot (ShiftRight)", canvas.width - 450, 230);

  if (data.score.hero >= 20) {
    context.fillStyle = "yellow";
    context.font = "150px Arial";
    context.fillText("Ninja WIN", canvas.width / 2 - 320, canvas.height / 2);
    restartKey();
    return;
  }
  if (data.score.rabbit >= 20) {
    context.fillStyle = "cyan";
    context.font = "150px Arial";
    context.fillText("Rabbit WIN", canvas.width / 2 - 320, canvas.height / 2);
    restartKey();
    return;
  }
}

function loop() {
  if (data.score.hero >= 20 || data.score.rabbit >= 20) {
    draw();
    backAudio.pause();
    return;
  }
  backAudio.volume = 0.07;
  backAudio.play();
  update();
  draw();
  requestAnimationFrame(loop);
}

loop();

document.addEventListener("keydown", function (evt) {
  // Hero-ի կառավարում (W, A, D)
  if (evt.code === "KeyD") data.hero.xDelta = 5;
  else if (evt.code === "KeyA") data.hero.xDelta = -5;

  if (evt.code === "KeyW") {
    if (!data.hero.isJumping) {
      data.hero.yDelta = data.hero.jumpForce;
      data.hero.isJumping = true;
    }
  }

  // Rabbit-ի կառավարում (Սլաքներ)
  if (evt.code === "ArrowRight") data.rabbit.xDelta = 5;
  else if (evt.code === "ArrowLeft") data.rabbit.xDelta = -5;

  if (evt.code === "ArrowUp") {
    if (!data.rabbit.isJumping) {
      data.rabbit.yDelta = data.rabbit.jumpForce;
      data.rabbit.isJumping = true;
    }
  }

  // Hero-ի կրակոց (Space)
  if (evt.code === "Space") {
    audio.currentTime = 0;
    audio.play();
    data.bullets.push({
      xDelta: 10,
      x: data.hero.x + data.hero.width,
      y: data.hero.y + 110,
      width: 90,
      height: 90,
    });
  }

  // Rabbit-ի կրակոց (ShiftRight)
  if (evt.code === "ShiftRight") {
    laserAudio.currentTime = 0;
    laserAudio.play();
    data.rabbitBullets.push({
      xDelta: -10,
      x: data.rabbit.x,
      y: data.rabbit.y + 95,
      width: 130,
      height: 130,
    });
  }

  // Խաղի ավարտից հետո վերսկսում ենք խաղը
  if (evt.code === "Enter") {
    if (data.score.hero >= 20 || data.score.rabbit >= 20) {
      restartGame();
    }
  }
});

document.addEventListener("keyup", function (evt) {
  if (["KeyD", "KeyA"].includes(evt.code)) data.hero.xDelta = 0;
  if (["ArrowRight", "ArrowLeft"].includes(evt.code)) data.rabbit.xDelta = 0;
});

function restartGame() {
  data.score.hero = 0;
  data.score.rabbit = 0;

  // Մաքրում ենք ՄԻԱՅՆ փամփուշտները
  data.bullets = [];
  data.rabbitBullets = [];

  // Վերադարձնում ենք երկու խաղացողներին իրենց սկզբնական տեղերը
  data.hero.x = 10;
  data.hero.y = canvas.height - 300;

  data.rabbit.x = canvas.width - 310;
  data.rabbit.y = canvas.height - 310;

  loop();
}

function restartKey() {
  context.font = "40px Arial";
  context.fillStyle = "white";
  context.fillText(
    "Press ENTER to Restart",
    canvas.width / 2 - 200,
    canvas.height / 2 + 100,
  );
}

function intersect(rect1, rect2) {
  const x = Math.max(rect1.x, rect2.x),
    num1 = Math.min(rect1.x + rect1.width, rect2.x + rect2.width),
    y = Math.max(rect1.y, rect2.y),
    num2 = Math.min(rect1.y + rect1.height, rect2.y + rect2.height);
  return num1 >= x && num2 >= y;
}
