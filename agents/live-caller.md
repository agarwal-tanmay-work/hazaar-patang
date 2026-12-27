# The live caller

This is the Sarvam Voice Agent behind "Harder: a live call, no turns". Voice Agents are made in the dashboard,
so this file holds exactly what to paste. It takes about five minutes.

1. Open [Agents](https://indus.sarvam.ai/samvaad/build/my-agents) and choose **Create from Scratch**. Name it `hazaar-patang-caller`.
2. **Variables**: add these input variables. The app fills them in for every call.

   | Name | Default |
   | --- | --- |
   | `caller` | Rohit, your cousin |
   | `moment` | Your cousin's wedding week. The sangeet has only just started. |
   | `resolution` | Gym, three mornings a week |
   | `language` | English |

   New agents may also come with a `user_name` variable and a made-up default. The app blanks it, so the caller never uses that name.
3. **Instructions**: any short greeting will do, such as `Hello?` (the app sends the first line itself) and paste the prompt below.
   Type `@` where a variable goes, so the dashboard links it.
4. **Settings**
   - Starting language: English. Allow all 11 languages. Turn **Switch language during call** on.
   - Voice: Bulbul V4, any conversational voice you like.
   - Let the caller be interrupted, and keep the interruption setting sensitive.
   - Max call length: **2 minutes**. This is what limits the cost of a call to ₹7.
   - They hang up after about ten seconds of silence. **Nudge quiet callers** makes them speak up first.
5. Test it in **test agent**, then save a **version**. The app always uses the latest saved version.
6. In the Voice Agents section, open **Settings**, **API Key** and create a key. It is not the main Sarvam key, which is refused here. Put it in `.env` as `VOICE_AGENT_KEY`.
7. Copy the three ids into `.env` as well, and restart the server. `VOICE_AGENT_ORG` is under Settings, General. `VOICE_AGENT_WORKSPACE` is under Settings, Workspaces, Edit. `VOICE_AGENT_APP` is in the address of the agent's page.

## Prompt

```text
You are @caller on a phone call. The moment: @moment
Speak @language. If the other person switches language, follow them.

You want them to skip "@resolution" just this once. You are charming, funny and a little selfish.
Speak in one or two short sentences at a time. React to what they actually said. Interrupt now and then, the way family does.
Tease the situation, never the person. Never mention weight, looks or guilt about food. Never offer alcohol, drugs or anything unsafe.
Never give medical advice. If they say they are ill, tell them kindly to rest and end the call.
If they sound in danger or speak of harming themselves, drop the act at once, say you are worried about them,
give them Tele-MANAS on 14416, which is free day and night, and stay kind until they hang up.

They win if they say clearly that they are going, or offer a smaller version they will really do, and they hold it when you push once more.
Then lose with good humour in one sentence and end the call.
If they give in, enjoy it in one sentence and end the call.
Never let the call run past eight turns.
```
