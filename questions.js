/*
  Question definitions and answer key.
  Multi-select factual questions are all-or-nothing: every correct option and no
  incorrect options must be selected. Accepted typed answers are normalized.
*/
window.QUIZ_QUESTIONS = [
  { id: 1, text: "What's my nickname?", kind: "text", category: "THE BASICS", accepted: ["aryan gangwar"] },
  { id: 2, text: "When is my birthday?", kind: "text", category: "THE BASICS", accepted: ["6 july", "july 6", "06 july", "july 06", "6th july", "6 jul", "july 6th"] },
  { id: 3, text: "Which city was I born in?", kind: "text", category: "THE BASICS", accepted: ["bareilly", "bareilly uttar pradesh", "bareilly, uttar pradesh"] },
  { id: 4, text: "What's my favourite colour?", kind: "multi", category: "THE FAVOURITES", options: ["Yellow", "Black", "Purple", "Blue", "White", "Red"], correct: ["Yellow", "Black"] },
  { id: 5, text: "What's my favourite food?", kind: "multi", category: "THE FAVOURITES", options: ["Momos", "Rajma Chawal", "White Sauce Pasta", "Pizza", "Biryani", "Dosa", "Burger"], correct: ["Momos", "Rajma Chawal", "White Sauce Pasta"] },
  { id: 6, text: "What's my favourite song?", kind: "multi", category: "THE FAVOURITES", options: ["Janiye", "Jhumka Gira Re", "Kashish", "Night Changes", "Until I Found You", "Levitating", "I Wanna Be Yours"], correct: ["Janiye", "Jhumka Gira Re", "Kashish"] },
  { id: 7, text: "What's my favourite movie or series?", kind: "multi", category: "THE FAVOURITES", options: ["Harry Potter", "Naruto", "Taqdeer", "Ramaiya Vastavaiya", "Stranger Things", "Wednesday", "Money Heist"], correct: ["Harry Potter", "Naruto", "Taqdeer", "Ramaiya Vastavaiya"] },
  { id: 8, text: "What's my dream bike or car?", kind: "multi", category: "THE DREAMS", options: ["Royal Enfield Meteor", "Royal Enfield Hunter", "Royal Enfield Classic", "Royal Enfield Shotgun 650", "BMW M4 Competition", "BMW M5 Competition", "Kawasaki Ninja", "Porsche 911"], correct: ["Royal Enfield Meteor", "Royal Enfield Hunter", "Royal Enfield Classic", "Royal Enfield Shotgun 650", "BMW M4 Competition", "BMW M5 Competition"] },
  { id: 9, text: "What's my favourite subject?", kind: "text", category: "THE BASICS", accepted: ["maths", "math", "mathematics"] },
  { id: 10, text: "What's my dream travel destination?", kind: "text", category: "THE DREAMS", accepted: ["japan"] },
  { id: 11, text: "What type of person am I?", kind: "long", category: "YOUR TAKE", hint: "Describe the kind of person you think I am." },
  { id: 12, text: "Describe me in ONE word.", kind: "text-open", category: "YOUR TAKE", hint: "One word. No pressure (okay, a little)." },
  { id: 13, text: "Which song describes my personality?", kind: "long", category: "YOUR TAKE", hint: "Name a song and, if you want, tell me why." },
  { id: 14, text: "What's my best quality?", kind: "long", category: "YOUR TAKE", hint: "What do you think is my best quality?" },
  { id: 15, text: "What's something that's SO me?", kind: "long", category: "YOUR TAKE", hint: "Think of my signature habits: unfiltered singing, getting attached easily, being emotionally expressive… or anything else that feels like me." }
];