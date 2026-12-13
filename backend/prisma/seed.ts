import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

/** The five stages from the concept note ("A Class That Grows With Them"). */
const LESSONS: { class: number; subject: string; title: string; minutes: number; prompt: string; hint: string }[] = [
  // Stage 1: Tiny Explorers (Class 1, ages 5-6)
  {
    class: 1,
    subject: 'Reading',
    title: 'Letter sounds',
    minutes: 15,
    prompt: 'Say the sound each letter makes: B, M, S, T. Can you think of a word that starts with each one?',
    hint: "B says 'buh' like in bat. Try making the sound out loud before you think of a word.",
  },
  {
    class: 1,
    subject: 'Maths',
    title: 'Counting to 100',
    minutes: 15,
    prompt: 'Count out loud from 1 to 20. Then skip-count by 10s up to 100.',
    hint: "After 9 comes 10, then it's 11, 12, 13 — just like 1, 2, 3 but with a '1' in front.",
  },
  {
    class: 1,
    subject: 'Maths',
    title: 'Shapes',
    minutes: 15,
    prompt: 'Find three shapes around you right now. Name each one: circle, square, or triangle?',
    hint: 'A square has 4 sides the same length. A triangle has 3 sides.',
  },
  {
    class: 1,
    subject: 'Art',
    title: 'Colours',
    minutes: 15,
    prompt: 'Name five things in the room and say what colour each one is.',
    hint: 'Mix blue and yellow paint — what new colour do you get?',
  },
  // Stage 2: Star Seekers (Class 2, ages 6-7)
  {
    class: 2,
    subject: 'Reading',
    title: 'Story reading',
    minutes: 20,
    prompt: 'Read a short story out loud. Who was the main character, and what did they want?',
    hint: 'Look at the pictures for clues if a word is tricky.',
  },
  {
    class: 2,
    subject: 'Maths',
    title: 'Addition',
    minutes: 20,
    prompt: 'Add these: 4 + 3, 6 + 5, 8 + 2. Use your fingers if it helps!',
    hint: 'Start with the bigger number and count up: 6, then 7, 8, 9, 10, 11.',
  },
  {
    class: 2,
    subject: 'Maths',
    title: 'Subtraction',
    minutes: 20,
    prompt: 'Solve: 9 − 4, 7 − 2, 10 − 6.',
    hint: 'Count backwards from the first number, the number of times in the second number.',
  },
  {
    class: 2,
    subject: 'Science',
    title: 'Plants',
    minutes: 20,
    prompt: 'What does a plant need to grow? Name three things.',
    hint: 'Think about what you give a houseplant: water, sunlight, and soil.',
  },
  {
    class: 2,
    subject: 'Science',
    title: 'Animals',
    minutes: 20,
    prompt: 'Pick an animal. Does it have fur, feathers, or scales? Where does it live?',
    hint: 'Animals with fur are usually mammals, like dogs and cats.',
  },
  // Stage 3: Curious Inventors (Class 3, ages 7-8)
  {
    class: 3,
    subject: 'Maths',
    title: 'Times tables',
    minutes: 25,
    prompt: 'Recite the 6 times table up to 6×10. Then try 7×7.',
    hint: '6×7 is the same as 6×6 plus one more 6.',
  },
  {
    class: 3,
    subject: 'Science',
    title: 'Simple machines',
    minutes: 25,
    prompt: 'Name a simple machine you use every day — a lever, wheel, or pulley. How does it make work easier?',
    hint: 'A seesaw is a lever: a little push on one side lifts someone on the other.',
  },
  {
    class: 3,
    subject: 'Coding',
    title: 'Intro to logic',
    minutes: 25,
    prompt: "If it's raining, you take an umbrella. It's raining. What do you do?",
    hint: "Follow the 'if-then' rule: if the first part is true, the second part happens.",
  },
  {
    class: 3,
    subject: 'Coding',
    title: 'Intro to coding',
    minutes: 25,
    prompt: 'Write three steps to make a sandwich, in the right order.',
    hint: 'Think like a robot: it only does exactly what you tell it, in order.',
  },
  {
    class: 3,
    subject: 'Robotics',
    title: 'Meet your Arduino',
    minutes: 20,
    prompt:
      "Look at your Arduino board. Find the USB port, the row of numbered pins, and the tiny light labelled 'L'. Plug it in with the USB cable — what does the 'L' light do?",
    hint: "The 'L' light blinks on its own as soon as the board is powered — that's the board saying hello before you've written any code.",
  },
  {
    class: 3,
    subject: 'Robotics',
    title: 'Blink an LED',
    minutes: 25,
    prompt:
      'Connect an LED and a resistor from pin 13 to GND. Try this code: turn pin 13 HIGH, wait one second, turn it LOW, wait one second, and repeat. What happens to the LED?',
    hint: "HIGH means 'on' and LOW means 'off'. delay(1000) just means 'wait one second' before the next step.",
  },
  // Stage 4: Bold Adventurers (Class 4, ages 8-9)
  {
    class: 4,
    subject: 'Maths',
    title: 'Fractions',
    minutes: 25,
    prompt: 'If a pizza is cut into 8 slices and you eat 3, what fraction did you eat?',
    hint: 'The bottom number is the total slices; the top number is how many you took.',
  },
  {
    class: 4,
    subject: 'Science',
    title: 'The water cycle',
    minutes: 25,
    prompt: 'Put these in order: rain, evaporation, clouds forming, water in the ocean.',
    hint: 'The sun heats water so it rises as vapour — that happens first.',
  },
  {
    class: 4,
    subject: 'Geography',
    title: 'Maps & places',
    minutes: 25,
    prompt: "Find your country on a map. What's one country that shares a border with it?",
    hint: 'Borders are the lines where one country ends and another begins.',
  },
  {
    class: 4,
    subject: 'Coding',
    title: 'Loops',
    minutes: 25,
    prompt: 'Write "jump" five times without typing it five separate times — what short instruction could repeat it for you?',
    hint: 'A loop says "do this 5 times" instead of writing the same line over and over.',
  },
  {
    class: 4,
    subject: 'Robotics',
    title: 'Button-controlled light',
    minutes: 25,
    prompt:
      'Wire a push button into pin 2 and an LED into pin 13. Write code that checks pin 2: if the button is pressed, turn the LED on; otherwise, turn it off.',
    hint: 'This is an "if": if the button reads pressed, turn the LED HIGH; if not, turn it LOW.',
  },
  {
    class: 4,
    subject: 'Robotics',
    title: 'Traffic light project',
    minutes: 25,
    prompt:
      'Wire a red, yellow and green LED to three pins. Make them light in order like a real traffic light: green for 3 seconds, yellow for 1 second, red for 3 seconds, then repeat.',
    hint: 'Turn one LED on and the others off for each step, with a delay() matching how long that colour should stay lit.',
  },
  // Stage 5: Future Makers (Class 5, ages 9-10)
  {
    class: 5,
    subject: 'Maths',
    title: 'Decimals & data',
    minutes: 30,
    prompt: 'Which is bigger: 0.4 or 0.25? Explain how you know.',
    hint: 'Line up the decimal points — compare the first digit after the point first.',
  },
  {
    class: 5,
    subject: 'Projects',
    title: 'Mini-project: build something',
    minutes: 30,
    prompt: 'Plan a small project — a model bridge, a poster, or a short story. What materials or steps will you need?',
    hint: "Start by listing 3 things you'll need before you begin building.",
  },
  {
    class: 5,
    subject: 'Communication',
    title: 'Public speaking',
    minutes: 30,
    prompt: 'Prepare a 1-minute talk about your favourite animal. Practise saying it out loud.',
    hint: 'Start with why you like it, then give two interesting facts.',
  },
  {
    class: 5,
    subject: 'Coding',
    title: 'Variables',
    minutes: 25,
    prompt: 'A game needs to remember a player\'s score. What would you name that piece of information, and what number would it start at?',
    hint: 'A variable is just a labelled box for a value, like "score = 0", that your code can change later.',
  },
  {
    class: 5,
    subject: 'Robotics',
    title: 'Reading a sensor',
    minutes: 30,
    prompt:
      'Connect a photoresistor (light sensor) to an analog pin. Read its value in bright light, then cover it with your hand. How much does the number change?',
    hint: 'Analog pins read a range of numbers, not just on/off — more light usually means a higher number.',
  },
  {
    class: 5,
    subject: 'Robotics',
    title: 'Build a simple alarm',
    minutes: 30,
    prompt:
      'Combine a light sensor with a buzzer: if the sensor reading drops below a number you choose (it\'s gone dark), sound the buzzer until the light comes back.',
    hint: 'This is the same "if" idea as the button lesson, but checking a sensor\'s number instead of a simple on/off press.',
  },
]

async function main() {
  const byClass = new Map<number, number>()
  for (const lesson of LESSONS) {
    const order = (byClass.get(lesson.class) ?? 0) + 1
    byClass.set(lesson.class, order)
    await prisma.lesson.upsert({
      where: { class_title: { class: lesson.class, title: lesson.title } },
      create: { ...lesson, order },
      update: { ...lesson, order },
    })
  }
  console.log(`Seeded ${LESSONS.length} lessons.`)
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
