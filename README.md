# Bot Signals

**Play with your Boxer robot again, using a modern Android phone.**

Boxer is the little blue robot toy from Spin Master. His original phone app is old and won't run on many newer phones. Bot Signals is a new, home-made app that sends Boxer the same 26 cards, with fresh drawings and simple instructions.

### [Download the app](../../releases/latest/download/Bot-Signals.apk)

It's free, with no adverts and no sign-up. It doesn't use the internet and doesn't ask for any permissions.

| Pick a card | See how to play | Send it to Boxer | Get help |
|---|---|---|---|
| ![All the cards](docs/home.jpg) | ![The Bot Bowling card](docs/card.jpg) | ![A card being sent](docs/sending.jpg) | ![How to get Boxer ready](docs/ready.jpg) |

## What you need

- A **Boxer robot**, charged and switched on.
- An **Android phone or tablet** with Android 8 or newer. To check yours, open **Settings**, then **About phone**.
- For some games, **Boxer's own remote** or a few things from around the house. Each card tells you what.

It doesn't work on iPhones or iPads.

## Put the app on your phone

The app isn't in the Play Store, so you add it yourself. It takes about a minute.

1. On your phone, tap **[Download the app](../../releases/latest/download/Bot-Signals.apk)**.
2. Your phone may say this type of file can be harmful. It says this about any app from outside the Play Store. Choose to keep the file if you're happy to go on.
3. Open the file. You'll find it in your **Downloads**.
4. If your phone says it can't install apps from here, tap **Settings**, switch on **Allow from this source**, then go back.
5. Tap **Install**, then **Open**.

If Google Play Protect says it doesn't recognise the app, that's because it's home-made. You can choose to install it anyway.

**Getting a newer version later?** Do the same again. It replaces the old one and keeps your favourites.

## Play your first card

1. **Get Boxer listening.** Turn him on. Hold the button on his back for 2 seconds, until you hear the **second** chime.
2. **Bring the phone close.** Put the bottom of the phone, where the speaker is, right next to him.
3. **Pick a card.** Soccer is a good first one.
4. **Send it.** Flick the card up, or tap **Send to Boxer**. Hold the phone still for about 6 seconds.

You may hear a faint, very high chirp. That's the message going to Boxer.

If he reacts before it finishes, you can tap **Stop**.

## The cards

### Games

![Drawings of the seven game cards](docs/cards-1.svg)

| Card | What Boxer does | What you need |
|---|---|---|
| Soccer | Pushes a ball at the goal | A small ball and a goal |
| Bot Bowling | Becomes the bowling ball | Light pins or empty bottles |
| DJ Bot | Plays music while you tilt him or wave your hand to mix it | Nothing |
| Paddle Bot | Rolls back and forth between two hands | Two hands, or a friend |
| Go Kart | Turns into a race car | His remote and a track |
| Stunt Show | Flips, spins and pulls wheelies | Plenty of floor |
| Sling Shot | Shoots forward when you pull him back and let go | Plastic cups |

### App games

These never came as paper cards. You can only play them with an app.

![Drawings of the eleven app game cards](docs/cards-2.svg)

| Card | What Boxer does | What you need |
|---|---|---|
| Crossbow | Launches at a target | A target drawn on paper |
| Laser Tank | Drives around firing pretend lasers | His remote |
| Fire Truck | Races off to an emergency | His remote |
| Fortune Teller | Answers your question when you shake him | Nothing |
| Game of Luck | Shows you what you've won when you shake him | Nothing |
| Dance Party | Plays a tune and dances | Some space |
| Singing Lessons | Warms up his voice and sings | Nothing |
| Trick Designer | Copies a trick you show him by hand | Nothing |
| Robo Snake | Plays the snake game on his face | His remote |
| Robo Tennis | Plays bat and ball on his face, using your hand | Nothing |
| Bricks | Lets you break bricks on his face, using your hand | Nothing |

### Feed Boxer

Give him something to eat or drink and see how he takes it.

![Drawings of the eight food and drink cards](docs/cards-3.svg)

Micro Chips, Helium, Spicy Pepper, Super Soda, Bean Burrito, Ice Cream, Motor Oil and Poison. It's all pretend.

## Handy things in the app

- **Swipe sideways** on an open card to see the next one.
- **Tap the heart** to save a card to your favourites.
- **Surprise me** picks a card for you, starting with ones you haven't sent yet.
- **Tap Boxer** on the main screen to see him show off.
- **Dark mode** comes on by itself if your phone uses it.

## If Boxer doesn't react

It works most of the time, but not every time. Try these in order:

1. **Hold the button on his back again** and wait for the second chime. This is the most common fix.
2. **Move the phone closer**, almost touching him. Take off a thick case if it covers the speaker.
3. **Disconnect headphones and Bluetooth speakers.** The sound has to come from the phone itself.
4. **Go somewhere quieter.**
5. On a Google Pixel, open **Settings**, then **Sound**, and turn off **Adaptive Sound**.
6. In the app, tap **Help** and turn on **Send for longer**.
7. Still nothing? In **Help**, turn on **Use the other signal**. This one is an experiment and may not work.

Check Boxer's battery too.

## Questions

**How does it work?**
Your phone plays a short run of very high notes. Boxer listens for them, and each card has its own tune.

**Does it use Bluetooth or Wi-Fi?**
No, only sound.

**Why does my phone get louder when I send a card?**
Boxer needs a loud signal, so the app turns the volume up and then puts it back. It doesn't do this when headphones are connected. You can switch it off in **Help**.

**Is the sound safe for pets and small children?**
Pets and children can hear high notes better than adults, and may not like them. Keep the phone away from their ears, and stop if it bothers them.

**Does the app know whether Boxer heard it?**
No. The phone can send a message, but Boxer can't answer back.

**Does it work on every phone?**
It should work on any phone with Android 8 or newer, and it's been tried on a Google Pixel 8a and a Samsung Galaxy S26. Some phone speakers may not play such high notes well enough.

**The app looks wrong or won't open properly.**
On an older phone, update **Android System WebView** and **Chrome** in the Play Store, then try again.

**How do I remove it?**
Hold your finger on the app's icon and choose **Uninstall**, like any other app.

## Tell us how it went

If something isn't working, or you've tried it on a different phone, [leave a note here](../../issues). Say which phone you have, which card you tried and what Boxer did.

## Open source

Bot Signals is open source under the [MIT licence](LICENSE). You can use it, change it and share it, even in something you sell, as long as you keep the licence note with it. The licence covers this app's code and drawings. It doesn't cover the signal recordings in `res/raw`, or the Boxer name or toy. Those belong to Spin Master.

To use the app, just [download it](../../releases/latest/download/Bot-Signals.apk). The code is here for anyone who'd like a look:

| What it is | Where to look |
|---|---|
| Card names and instructions | `assets/cards.js` |
| Drawings | `assets/art.js` |
| Colours and layout | `assets/style.css` |
| Buttons and animations | `assets/app.js` |
| The recordings Boxer hears | `res/raw` |
| How each card's signal is put together | `src/uk/secondlife/botsignals/Signal.java` |

## Good to know

Bot Signals is a fan project. It isn't an official Spin Master product, and Boxer is their toy. The drawings and screens were made fresh for this app. The signal recordings come from the original Boxer app and are used with permission from Spin Master.
