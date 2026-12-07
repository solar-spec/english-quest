// English Quest 1.0. Unit 2, Word list, s. 33. Zdania ćwiczeniowe są autorskie.
(() => {
  function set(id, mode, name, entries) {
    const words = entries.trim().split('\n').map(line => {
      const [en, pl, example, answer] = line.trim().split('|');
      return answer ? { en, pl, example, answer } : { en, pl, example };
    });
    return { id, mode, name, words };
  }

  window.EQ_SETS = [
    set('u2-friend', 'school', 'Cechy przyjaciela', `
Come off it!|Daj spokój!|“I can run faster than a car!” “___”|Come off it!
fall out|pokłócić się|We sometimes ___ when we play games.
I get you.|Rozumiem cię.|“I feel shy on my first day.” “___ I felt shy too.”|I get you.
make fun of somebody|naśmiewać się z kogoś|It is unkind to ___ because of their clothes.
You can say that again.|Dokładnie tak, jak mówisz.|“This test is hard!” “___”|You can say that again.
be honest|być szczerym|Please ___ and tell me what happened.
be into the same things|mieć podobne zainteresowania|Two friends can ___, like music and sport.
be kind|być miłym, być życzliwym|Please ___ to the new student.
cheer somebody up|rozweselić kogoś|A funny story can ___ on a bad day.
get on well|mieć dobre relacje|My sister and I ___ with each other.
give support|wspierać|Good friends ___ when things are hard.
have the same sense of humour|mieć podobne poczucie humoru|We laugh at the same jokes because we ___.
make friends|zaprzyjaźnić się|I want to ___ at my new school.
show loyalty|okazać lojalność|Friends ___ when they stand by each other.
show respect|okazać szacunek|We ___ by listening when others speak.
take an interest|zainteresować się|I try to ___ in my friend's hobbies.
tell the truth|mówić prawdę|It's important to ___ even when it's hard.
`),
    set('u2-character', 'school', 'Przyjaciele i cechy charakteru', `
acquaintance|znajomy|Tom is an ___; we have only met twice.
ambitious|ambitny|Maya is ___ and wants to start her own business.
bad-tempered|wybuchowy, w złym humorze|My brother feels ___ when he is tired.
caring|opiekuńczy|My aunt is ___ and always looks after us.
close friend|bliski przyjaciel|I tell my secrets to my ___.
extrovert|ekstrawertyk|An ___ often enjoys meeting new people.
gang|paczka, grupa przyjaciół|Our ___ meets in the park every Friday.
gentle|delikatny|Please be ___ with the little kitten.
good listener|dobry słuchacz|Sara lets me finish speaking. She is a ___.
good-tempered|opanowany|Our coach is ___ and rarely gets angry.
hang out (with)|spędzać czas (z kimś)|I like to ___ my friends after school.|hang out with
hit it off (with)|złapać z kimś dobry kontakt|I hope I ___ my new classmates.|hit it off with
introvert|introwertyk|I'm an ___ and I enjoy quiet time alone.
keep a secret|dochować tajemnicy|Can you ___ about the surprise party?
mate|kumpel, kolega|Ben is my best ___ at school.
sensitive|wrażliwy|Ella is ___ and harsh words hurt her.
stubborn|uparty|He's so ___ that he won't change his mind.
talkative|rozmowny, gadatliwy|My cousin is very ___ and loves long chats.
`),
    set('u2-need', 'school', 'Przyjaciel w potrzebie', `
do a part-time job|pracować na niepełen etat|I want to ___ for a few hours a week.
do somebody a favour|wyświadczyć komuś przysługę|You can ___ by carrying their bags.
earn money|zarabiać pieniądze|Some teens ___ by walking dogs.
learn a lesson|dostać nauczkę|We can ___ from a mistake.
make a difference|wnieść zmianę, zmienić wszystko|One kind act can ___ to someone's day.
put your mind to|postarać się|You can learn this song if you ___ it.
`),
    set('u2-classroom', 'school', 'Klasa otwarta na wszystkich', `
ashamed|zawstydzony|I felt ___ after I laughed at my friend.
awkward|niezręczny|There was an ___ silence after my joke.
bothered|zaniepokojony|You look ___ about something. Can I help?
dyslexia|dysleksja|I have ___ and use audio to help me read.
hearing impairment|wada słuchu|He has a ___ and uses captions on videos.
jealous|zazdrosny|I felt ___ when my friend won the prize.
learning difficulty|trudność w nauce|Dyslexia is a type of ___.
physically disabled|niepełnosprawny fizycznie|The club welcomes ___ students.
stressed|zestresowany|I feel ___ before a big exam.
upset|zasmucony|She felt ___ when her best friend moved away.
visually impaired|słabo widzący, niewidomy|The museum offers audio guides for ___ visitors.
wheelchair user|osoba poruszająca się na wózku inwalidzkim|As a ___, I use the ramp to enter the library.
`),
    set('u2-relationships', 'school', 'Relacje z ludźmi', `
be fond of|lubić (kogoś/coś)|You must ___ cats. You have pictures of them everywhere!
be keen on|bardzo lubić (coś)|To enjoy this club, you need to ___ sport.
catch up with|nadrobić zaległości|I missed a week and need to ___ my schoolwork.
cooperate with|współpracować z kimś|We ___ another class on the project.
fall out with|pokłócić się z kimś|I don't want to ___ my sister over a game.
get to know|poznać|I'd like to ___ the new student.
have lots in common|mieć wiele wspólnego|We both love music and art. We ___.
keep in touch|pozostawać w kontakcie|Let's ___ by sending messages.
look out for|dbać o kogoś|Good teammates ___ each other.
look up to|podziwiać kogoś|I ___ my aunt because she helps people.
rely on|polegać na kimś|I can ___ my friend to help me.
turn to|zwrócić się do kogoś|Who can you ___ when you need help?
`),
    set('u2-family', 'school', 'Rodzina, święta i uroczystości', `
adopted|adoptowany|My cousin was ___ when he was a baby.
bank holiday|dzień wolny od pracy|The bank is closed because today is a ___.
Diwali|Diwali, hinduistyczne święto światła|We light lamps for ___, the festival of lights.
Easter|Wielkanoc|At ___, my family paints eggs.
Eid|święto muzułmańskie|After Ramadan, we celebrate ___ al-Fitr.
get together|spotkać się|Let's ___ for lunch on Sunday.
half-|przyrodni|We have the same dad but different mums. He is my ___brother.
Hanukkah|Chanuka, żydowskie Święto Świateł|My family lights candles for eight nights during ___.
identical (twins)|bliźnięta jednojajowe|The sisters look almost exactly alike. They are ___.|identical twins
-in-law|powinowaty|My husband's brother is my brother___.
name day|imieniny|Today is my ___, the day linked to my first name.
New Year's Eve|sylwester|We count down to midnight on ___.
partner|partner|My aunt lives with her ___, Sam.
second cousin|dalszy kuzyn / dalsza kuzynka|Our mums are first cousins, so he is my ___.
send a card|wysłać kartkę|Let's ___ to Grandma for her birthday.
step-|przybrany|My dad's new wife is my ___mother.|step
Thanksgiving|Święto Dziękczynienia|In the US, families celebrate ___ in November.
twins|bliźnięta|My sisters are ___. They were born on the same day.
`),
    set('u2-friendship', 'school', 'Przyjaźń w świetle nauki', `
cold|przeziębienie, katar|I have a ___ and a runny nose.
cough|kaszel|I have a bad ___ and a sore throat.
gene|gen|A ___ is a small part of your DNA.
hormone|hormon|Insulin is a ___ that helps control blood sugar.
immune system|system odpornościowy|Your ___ helps your body fight infections.
recover|zdrowieć|I need to rest and ___ from the flu.
stress|stres|A walk helps me deal with ___ before a test.
suffer|cierpieć|Some people ___ from headaches.
symptom|objaw, symptom|A cough can be a ___ of a cold.
virus|wirus|A ___ can cause a cold.
`),
    set('u2-family-examples', 'school', 'Rodzina · przykłady ze strony 33', `
parents-in-law|teściowie|My wife's parents are my ___.
stepmother|macocha|My father's new wife is my ___.
`),
    set('a1-hello', 'basic', 'Pierwsza rozmowa', `
hello|cześć (na powitanie)|Say ___ when you meet a friend.
good morning|dzień dobry (rano)|At eight in the morning, I say “___”.
goodbye|do widzenia|When I leave, I say “___”.
thank you|dziękuję|Say ___ when someone helps you.
please|proszę (przy prośbie)|Can I have some water, ___?
sorry|przepraszam|I'm ___ I'm late.
yes|tak|“Are you Ola?” “___, I am.”
no|nie|“Are you Tom?” “___, I'm Leo.”
my name is|mam na imię|Hello, ___ Ola.
how are you?|jak się masz?|When I see my friend, I ask, “___”
I'm fine|mam się dobrze|“How are you?” “___, thanks.”
nice to meet you|miło cię poznać|“This is my friend Ben.” “Hi, Ben. ___!”
`),
    set('a1-school', 'basic', 'W mojej klasie', `
school|szkoła|I go to ___ to learn.
teacher|nauczyciel / nauczycielka|My English ___ helps me learn new words.
student|uczeń / uczennica|I am a ___ at this school.
book|książka|I read a ___ at home.
notebook|zeszyt|I write new words in my ___.
pen|długopis|My ___ writes in blue ink.
pencil|ołówek|I draw with a ___ and use a rubber.
desk|biurko, ławka szkolna|My book and pencil are on my ___.
chair|krzesło|I sit on a ___.
bag|torba|I carry my books in a ___.
listen|słuchać|I ___ to my teacher.
write|pisać|I ___ my name with a pen.
`),
    set('a1-day', 'basic', 'Mój dzień', `
get up|wstawać|I ___ at seven in the morning.
have breakfast|jeść śniadanie|I ___ before school in the morning.
drink water|pić wodę|I ___ from my bottle.
go to school|iść do szkoły|I ___ with my bag and books.
walk|chodzić pieszo|I ___ to school on foot.
have lunch|jeść obiad w południe|At twelve we ___ in the school canteen.
go home|iść do domu|After school I ___ to see my family.
do my homework|odrabiać moją pracę domową|I ___ for tomorrow's English lesson.
read|czytać|I ___ a book in bed.
play|grać|I ___ football with my friends.
watch TV|oglądać telewizję|We ___ in the living room after dinner.
go to bed|iść spać|I ___ at ten at night.
`)
  ];
})();
