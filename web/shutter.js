// Queue encoding for the next finished frame. WebGL can discard its drawing
// buffer as soon as the frame has been presented to the browser.
export function shutter(canvas) {
  const canCopy=Boolean(window.isSecureContext && navigator.clipboard?.write && window.ClipboardItem)
  let request
  return {
    canCopy,
    async capture(action,album=false) {
      if(request)throw Error('Photo already in progress')
      if(action==='copy' && !canCopy)throw Error('Copy needs a secure browser context')
      const image=new Promise((resolve,reject)=>{request={resolve,reject}})
      if(action==='copy'){
        // WebKit checks activation at write(), before the PNG promise settles.
        await navigator.clipboard.write([new ClipboardItem({'image/png':image})])
        return
      }
      const blob=await image
      const url=URL.createObjectURL(blob)
      const link=document.createElement('a')
      link.href=url
      link.download=(album?'brightwick-01-snow-ball-':'brightwick-')+new Date().toISOString().replace(/[:.]/g,'-')+'.png'
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(()=>URL.revokeObjectURL(url),30000)
      if(album){
        // The full PNG download succeeds even if thumbnail decoding is unavailable.
        try {
          const bitmap=await createImageBitmap(blob)
          const scale=256/Math.max(bitmap.width,bitmap.height)
          const thumb=document.createElement('canvas')
          thumb.width=Math.max(1,Math.round(bitmap.width*scale))
          thumb.height=Math.max(1,Math.round(bitmap.height*scale))
          thumb.getContext('2d').drawImage(bitmap,0,0,thumb.width,thumb.height)
          bitmap.close()
          const jpeg=thumb.toDataURL('image/jpeg',.8)
          if(jpeg.length<=64000 && jpeg.startsWith('data:image/jpeg;base64,')) return jpeg
        } catch { return }
      }
    },
    finish(photo) {
      if(!request)return
      const {resolve,reject}=request
      request=undefined
      if(!photo)return reject(Error('Camera closed'))
      try {
        canvas.toBlob(blob=>blob?resolve(blob):reject(Error('PNG unavailable')),'image/png')
      } catch(error){reject(error)}
    }
  }
}
