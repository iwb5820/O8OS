// Keep the summary local. Denied clipboard access still permits manual copying.
export async function copyText(text,field,status){
  field.value=text
  try{
    await navigator.clipboard.writeText(text)
    field.hidden=true
    status.textContent='已复制'
  }catch{
    field.hidden=false
    field.select()
    status.textContent='请手动复制下方文字'
  }
}
