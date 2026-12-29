// Queue encoding for the next finished frame. WebGL can discard its drawing
// buffer as soon as the frame has been presented to the browser.
export function shutter(canvas) {
  const canCopy=Boolean(window.isSecureContext && navigator.clipboard?.write && window.ClipboardItem)
  let request
  return {
    canCopy,
    async capture(action) {
      if(request)throw Error('Photo already in progress')
      if(action==='copy' && !canCopy)throw Error('Copy needs a secure browser context')
      const image=new Promise((resolve,reject)=>{request={resolve,reject}})
      if(action==='copy'){
        // WebKit checks activation at write(), before the PNG promise settles.
        await navigator.clipboard.write([new ClipboardItem({'image/png':image})])
        return
      }
      const url=URL.createObjectURL(await image)
      const link=document.createElement('a')
      link.href=url
      link.download='brightwick-'+new Date().toISOString().replace(/[:.]/g,'-')+'.png'
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(()=>URL.revokeObjectURL(url),30000)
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
