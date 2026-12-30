// Newest first. Keep one playable suggestion per changelog entry.
export const releases=[
  ['2.7.0','Backyard splash','Go through the middle cottage’s glass door and choose Swim together. Watch Filippe paddle with his seal tail and spot Harry Pawter’s blue patterned shorts. Reopen What’s New from the Menu anytime.'],
  ['2.6.0','Race to the forest','Walk from the plaza to the pines at the quicker pace from 2.5.1. Hold Shift or push the stick to its rim to run twice as fast as you walk.'],
  ['2.5.1','Follow the forest compass','Take the wide path right of the middle cottage and follow the compass to Star Lake or Lantern Mine. Back home, cheer Harry on at the pool or replay bedtime upstairs.'],
  ['2.5.0','A trail home','Follow the gold arrows to camp. Head south through the firs to walk back to the village.'],
  ['2.4.0','Swimming lessons','Watch Filippe sweep his paired hind flippers with his tail while Harry learns the front crawl. Join a shared swim even after the lap starts.'],
  ['2.3.0','Family adventures','Climb the cottage stairs for bedtime, or visit camp to fish at Star Lake and uncover three floors of Lantern Mine.'],
  ['2.2.0','Two walkers','Join the shared village as Kevin and Helen on separate devices. Meet Harry and Filippe in the plaza.'],
  ['2.1.0','Under the stars','Pack for camp, pitch a tent and cook for four. Pick a sleeping bag to change night into morning.'],
  ['2.0.1','Dance together','Start a dance outside and open Camera to catch everyone joining in.'],
  ['2.0.0','The Snow Ball','Open the envelope in Menu and help all four friends finish their favors in any order.'],
  ['1.9.4','Snow Market','Choose a decoration, paint it and turn it before placing it outside.'],
  ['1.9.3','Cottage colors','Try the Moonlit theme inside the cottage and turn a chair to face the lanterns.'],
  ['1.9.2','Find the shops','Look for carved flowers, a pot and pink thread to find the greenhouse, kitchen and tailor.'],
  ['1.9.1','A double harvest','Plant Aurora beside another flower and wait for both to bloom. Look for the pink ×2.'],
  ['1.9.0','A winter wish','Share a bench with a friend, shake a fir or make a wish at the Christmas tree.'],
  ['1.8.0','After sunset','Check the time in Menu and watch the garlands light up at dusk.'],
  ['1.7.1','Village keepsakes','Unlock a reward and revisit your village to see what you kept.'],
  ['1.7.0','A little compass','Follow the needle until it turns into a heart.'],
  ['1.6.0','Wider lanes','Start at the gold and green mosaic and loop behind the houses.'],
  ['1.5.1','Six dances','Open Dance and drag around the wheel to preview each routine.'],
  ['1.5.0','A familiar doorstep','Leave your walker inside a cottage and return to the same spot next time.'],
  ['1.4.0','A fresh angle','Drag to look around, then tap the center icon to restore your view.'],
  ['1.3.1','Encore','Let a dance loop and see if a nearby friend waves.'],
  ['1.3.0','A guided tour','Tap the quest arrow for a peek at your next stop. Walk to skip the tour.'],
  ['1.2.0','Pick a walker','Tap your name in solo play to lead as Kevin, Helen, Harry the teddy bear or Filippe the seal.'],
  ['1.1.5','Graphics settings','Choose Auto in Settings and switch on the frame counter.'],
  ['1.1.4','Ice crystals','Zoom in on the rolling snowball to catch the glint of ice.'],
  ['1.1.3','Snow trails','Follow the blue groove behind the snowball and see where it grew.'],
  ['1.1.2','A quick hello','Tap the village after a greeting to get back to exploring.'],
  ['1.1.1','Roll a bigger snowball','Steer the ball across untouched snow to make it grow.'],
  ['1.1.0','Winter courtyard','Find both snowmen near the snowy plaza.'],
  ['1.0.14','Face to face','Greet a friend and turn your phone sideways to see the two of you together.'],
  ['1.0.13','A friendly chat','Tap the chat button beside a friend for a close-up.'],
  ['1.0.12','Woodland pines','Count the snowy tiers on a pine beyond the plaza.'],
  ['1.0.11','Tree trimmings','Walk around the Christmas tree and look for ornaments on the branch tips.'],
  ['1.0.10','A seal’s waddle','Watch both tips of Filippe’s tail lift as he moves through the snow.'],
  ['1.0.9','Footprints','Walk through the snow and watch your prints fade.'],
  ['1.0.8','A rolling start','Give the snowball a shove and step back to watch it coast.'],
  ['1.0.7','Meet the boys','Walk up to Harry or Filippe and wait for him to come closer.'],
  ['1.0.6','Hello, Helen','Walk over to Helen and tap E or the chat button.'],
  ['1.0.5','Winter outfits','Find Filippe’s bucket hat and striped scarf.'],
  ['1.0.4','Fabric details','Move closer to see the weave of the winter clothes.'],
  ['1.0.3','Across the plaza','Turn the camera from the village toward the distant trees.'],
  ['1.0.2','Still water','Visit the pond and watch the surface in the winter light.'],
  ['1.0.1','Stone paths','Look down at the rounded paving stones underfoot.'],
  ['1.0.0','Welcome to Brightwick','Walk around the Christmas tree as Kevin and meet the family.']
]

export function visit(actor,storage){
  const key='brightwick:last-opened:'+(actor??'solo')
  const latest=releases[0][0]
  let count=-1
  try {
    storage??=window.localStorage
    const last=storage.getItem(key)
    count=releases.findIndex(([version])=>version===last)
    const newer=/^\d+\.\d+\.\d+$/.test(last) && last.localeCompare(latest,'en',{numeric:true})>0
    if(count!==0 && !newer) storage.setItem(key,latest)
  } catch { /* Private browsing can block reads or writes. */ }
  return count<0?{recent:true,count:3}:{recent:false,count}
}

export function notes(recent,count){
  const end=Math.max(1,count)
  const entries=list=>list.map(([version,title,tip])=>
    `<article><small>v${version}</small><h3>${title}</h3><p>${tip}</p></article>`).join('')
  return `<p>${recent?'Recent highlights':count?'Since your last visit':'Latest release'}</p>`+
    entries(releases.slice(0,end))+
    (end<releases.length?`<details><summary>Earlier versions (${releases.length-end})</summary>${entries(releases.slice(end))}</details>`:'')
}

export function showNews(actor,review){
  const {recent,count}=visit(actor)
  const menu=document.querySelector('#menu'),button=document.querySelector('#whats-new')
  const dialog=document.querySelector('#release-notes')
  if(count){
    menu.dataset.news=recent?'New':count+' new'
    menu.setAttribute('aria-label','Open menu, What’s New available')
    document.querySelector('#pack').addEventListener('beforetoggle',()=>{
      delete menu.dataset.news
      menu.setAttribute('aria-label','Open menu')
    },{once:true})
  }
  const content=dialog.querySelector('div')
  function open(launch){
    content.innerHTML=launch?'':notes(recent,count)
    if(review){
      const camp=document.querySelector('#camp')
      content.insertAdjacentHTML('afterbegin',`<article class="camp-review">
        <h3>New at the campsite</h3>
        <p>Red marks the <strong>stone fire ring</strong> and <strong>wooden bucket</strong> beside the bench.</p>
        <p>Pack a meal in <strong>Camp</strong>. Walk north between the frozen ponds. At the tall fir, turn left for <strong>Lantern Hollow</strong> or right for <strong>Starlight Ridge</strong>. Tap <strong>Pitch</strong> or press <strong>F</strong>.</p>
        <p>Already camping? Return to your tent. Toggle the glow in <strong>Menu → What’s New</strong>.</p>
        <footer><button id="review-glow" aria-pressed="${review.glow}">Red glow</button>
        ${camp.hidden || camp.disabled?'':'<button id="review-camp">Open Camp</button>'}</footer>
      </article>`)
      const toggle=dialog.querySelector('#review-glow')
      toggle.onclick=()=>{
        review.glow=!review.glow
        toggle.setAttribute('aria-pressed',String(review.glow))
      }
      const go=dialog.querySelector('#review-camp')
      if(go) go.onclick=()=>{
        dialog.close()
        camp.click()
      }
    }
    dialog.showModal()
    dialog.scrollTop=0
  }
  button.onclick=()=>open(false)
  dialog.onclose=()=>menu.focus()
  if(review) open(true)
}
