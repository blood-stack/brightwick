// Topic order matches the landmark codes in ponder(). Braces refer to a
// family member by actor ID, or directly to the listener when they're here.
export const objects=['','pond','tailor shop','greenhouse','bench','tree','snowball','kitchen']
export const icons=['','🐟','🧣','🌷','🪑','🎄','⛄','🍪']
const dad=[
  ['What should we build for the pond?', ['A dock','Wide enough for eight dangling feet.'],['A bridge','{2} can be chief inspector.'],['A tiny boat','I bet {3} would like seats for the fish.']],
  ['Which scarf should I try on?', ['Red','Just like the one I got from {1}!'],['Long','Long enough to wrap all four of us.'],['Stripy','I’ll stand very still and pretend to be a candy cane.']],
  ['What could I build for the flowers?', ['A little roof','With a sunroof, naturally.'],['A shelf','Low enough for {3} to see every bloom.'],['A sign','“Please grow.” I’ll ask {2} to sign it.']],
  ['Room for one more on that bench?', ['Scoot over','There. Now we’re sharing a pocket.'],['Build it bigger','I knew I brought a hammer for a reason.'],['Sit on my lap','Me? Better brace those knees!']],
  ['Who gets to put the star up?', ['Both boys','One shoulder each. Wish me luck.'],['Mom and Dad','I’ll hold the ladder. I trust {1} with the star.'],['All of us','Four hands on the ladder, four on the star.']],
  ['What does a snowball need in a house?', ['Round doors','I got a plan from {3}. It’s one big circle.'],['A cold bed','I’ll borrow a shelf in the freezer.'],['A doorbell','Low down. He’ll ring it with his nose.']],
  ['What should I sneak into breakfast?', ['Heart pancakes','One for {1} and two tiny ones for the boys.'],['Berries','I’ll hide a smile under each pancake.'],['Extra hugs','Good. Those are impossible to burn.']]
]
const mom=[
  ['What are those fish whispering about?', ['Our supper','I promise it’s soup tonight.'],['The dance','I think the fish adore {2}.'],['A secret','Let’s whisper one back. I love you.']],
  ['What should I sew into our coats?', ['A heart','Right over the one that misses you.'],['Big pockets','Big enough for four cold hands.'],['A bell','Then I’ll hear every hug coming.']],
  ['Who gets the first Frostbell?', ['Our family','One vase, four chairs. Perfect.'],['Snowball','I’ll ask {3} which end is up.'],['You','Oh! Come smell it with me.']],
  ['What shall we do on the bench?', ['Tell a story','Once there were two bears and one very small chair…'],['Cuddle','Come closer. I saved the warm side.'],['Add a seat','I bet {0} could fit another seat here.']],
  ['What should we hang on the tree?', ['Our mittens','One from each of us. Hold hands to keep warm.'],['Little bells','We’ll hear the wind playing our song.'],['A photo','That one of {0} with a mitten on each ear.']],
  ['What shall we call that little snowball?', ['Puff','That’s the sound I hear from {3} in the snow.'],['Sir Round','I shall curtsy every time he rolls by.'],['Baby','Quick, knit a blanket out of snowflakes!']],
  ['What makes soup taste like home?', ['Your cooking','My favorite part is watching you have seconds.'],['Everyone here','Four chairs pulled close. That’s my recipe.'],['Tiny stars','I’ll cut the carrots. You count the stars.']]
]
const brother=[
  ['How can I show {3} the fish without scaring them?', ['Whisper','I’ll whisper the names. I know three. All Bob.'],['Sit still','I can do that. Even my knees can.'],['Hold hands','Good. Then nobody falls in. Especially me.']],
  ['What should I get for {3} at the shop?', ['Matching hats','Then everyone will know we’re brothers.'],['Soft mittens','I’ll warm them up in my pockets first.'],['A cape','Two capes, please. Heroes need backup.']],
  ['Which flower should I pick for {1}?', ['The tallest','I’ll stand on my toes to be taller.'],['Two little ones','One from me and one from {3}.'],['The pink one','I knew it. That’s the color of a kiss.']],
  ['I saved a seat for {3}. Where do I sit?', ['Right beside','Good. We can share my scarf.'],['On the end','I’ll be the armrest. A very good one.'],['In the middle','Then I get a hug from both sides. Clever.']],
  ['How can I help {3} reach the star?', ['A piggyback','Good plan. {0} can lift us both. Probably.'],['Hang it low','A star at nose height! I’ll move mine too.'],['Make a ladder','I’ll draw it. {0} can do the hammer part.']],
  ['How do I teach Snowball to stop rolling?', ['Say “freeze”','He already did that. That’s how he got here.'],['Catch him','I’ll catch. {3} can do the victory hug.'],['Roll with him','I’ll go first and check for bumps.']],
  ['How should I split the last bun with {3}?', ['Half each','I measured with my thumbs. Close enough.'],['Save the soft bit','That’s the best bit. I love {3} more than buns.'],['Share with everyone','Four pieces! I can count that high. Watch.']]
]
const harry=[
  ['My fluff gets wet! How do we tuck the fish in?', ['Bubble blanket','Pop pop! One more kiss for the little fish.'],['Sing softly','Can {2} hum too? That’s my sleepy sound.'],['Blow a kiss','Mwah! Look! They sent bubbles back!']],
  ['Can we get one GIANT sweater for all of us?', ['Four neck holes','And a little hole for my teddy tummy!'],['Long sleeves','I’ll sneak down a sleeve and tickle {2}!'],['A big pocket','Yes! I’ll nap in there by everybody’s heart.']],
  ['Do flowers like bear hugs?', ['Gentle ones','I’ll use just the tips of my paws.'],['Hug the pot','Ooh! A warm tummy for the roots!'],['Ask first','Hello, flower! Oh! It nodded at me!']],
  ['Can this bench be our cuddle boat?', ['Aye aye!','{2} can steer. I’m the life fluff!'],['Who’s coming?','All of us! Nobody gets left on the snow.'],['It needs a sail','My blankie! It knows the way home.']],
  ['Can I give {2} a star?', ['Which one?','The twinkly one! It laughs like my big brother.'],['Make one','I’ll put my softest fluff inside!'],['Be the star','Ta-da! I’m a shooting bear! Catch me!']],
  ['What if Snowball’s full of fluff like me?', ['Give him a hug','Squish! Ooh, he hugged my paws back!'],['Snow fluff!','We match! I’m the indoor kind!'],['Tell your brother','I love {2} THIS much! Bigger than Snowball!']],
  ['I smell cookies! Who gets my first one?', ['Your brother','I saved the one with two hearts for {2}!'],['Mom and Dad','One bite each! Then a big sticky kiss!'],['You do','I’ll nibble a moon and share the stars!']]
]
const lines=[dad,mom,brother,harry]
export function conversation(speaker,topic,listener){
  const [question,...choices]=lines[speaker][topic-1]
  const say=text=>text.replace(/\{(\d)\}/g,(match,id)=>{
    if(Number(id)===listener) return 'you'
    return (speaker<2?['Kevin','Helen','Filippe','Harry']:['Dad','Mom','Filippe','Harry'])[id]
  }).replace(/(^|[.!?] )you\b/g,'$1You')
  return {question:say(question),choices:choices.map(([label,reply])=>[say(label),say(reply)])}
}

export function thoughtUI(names,ask){
  const layer=document.querySelector('#thoughts')
  const replies=document.querySelector('#replies')
  const message=document.querySelector('#greeting em')
  const topics=new Uint8Array(4)
  const bubbles=names.map((name,id)=>{
    const bubble=document.createElement('button')
    bubble.hidden=true
    bubble.onclick=()=>ask(id)
    layer.append(bubble)
    return bubble
  })
  function reset(){
    replies.hidden=true
    replies.replaceChildren()
  }
  return {
    reset,
    topic:id=>topics[id],
    update(frame,visible,labels){
      if(layer.hidden===visible) layer.hidden=!visible
      if(!visible){topics.fill(0);return}
      const a=frame.actors,p=frame.player*4
      for(const [id,bubble] of bubbles.entries()){
        const topic=frame.thoughts[id]
        if(bubble.hidden===Boolean(topic)) bubble.hidden=!topic
        if(topic){
          if(topic!==topics[id]){
            bubble.textContent=icons[topic]
            bubble.setAttribute('aria-label','Ask '+names[id]+' about the '+objects[topic])
          }
          const distant=Math.hypot(a[p]-a[id*4],a[p+1]-a[id*4+1])>=2.5
          if(bubble.disabled!==distant) bubble.disabled=distant
          const anchor=labels.children[id].style
          bubble.style.left=anchor.left
          bubble.style.top=anchor.top
        }
        topics[id]=topic
      }
    },
    choose(index){
      if(replies.hidden) return false
      replies.children[index].click()
      return true
    },
    ask(id,player){
      const {question,choices}=conversation(id,topics[id],player)
      message.textContent=question
      for(const [i,[label,response]] of choices.entries()){
        const button=document.createElement('button')
        button.textContent=(i+1)+' · '+label
        button.onclick=()=>{
          reset()
          message.textContent=response
          message.parentElement.focus({preventScroll:true})
        }
        replies.append(button)
      }
      replies.hidden=false
    }
  }
}
