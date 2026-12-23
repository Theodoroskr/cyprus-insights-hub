import asyncio,json,re
from pathlib import Path
from playwright.async_api import async_playwright
TITLE='Commission disburses nearly €10 billion to Ukraine under the €90 billion Ukraine Support Loan*'
async def main():
 session=json.load(open('/root/.cache/lovable-auth/session.json'))
 env=Path('.env').read_text();base=re.search(r'VITE_SUPABASE_URL=["\']?([^"\'\n]+)',env).group(1);key=re.search(r'VITE_SUPABASE_PUBLISHABLE_KEY=["\']?([^"\'\n]+)',env).group(1)
 async with async_playwright() as p:
  ctx=await p.request.new_context(extra_http_headers={'apikey':key,'Authorization':'Bearer '+session['access_token'],'Content-Type':'application/json'})
  ids=[]
  try:
   cases=[('Cyprus English',{'market':'cy','source_language':'en'},1),('Greece English',{'market':'gr','source_language':'en'},0),('Cyprus Greek',{'market':'cy','source_language':'el'},0),('Both markets',{'market':'both','source_language':'both'},1),('Excluded phrase',{'market':'cy','source_language':'en','excluded_keywords':[TITLE]},0)]
   for name,fields,n in cases:
    response=await ctx.post(base+'/rest/v1/clipping_lists',headers={'Prefer':'return=representation'},data=json.dumps({'user_id':session['user_id'],'name':'Rule check '+name,'keywords':[TITLE],**fields}))
    assert response.status==201,await response.text();id=(await response.json())[0]['id'];ids.append(id)
    response=await ctx.post(base+'/rest/v1/rpc/clipping_report',data=json.dumps({'p_list':id,'p_from':'2026-12-22','p_to':'2026-12-22'}))
    report=await response.json();assert response.status==200,report;assert report['total']==n,(name,report['total']);print(name,'rule passed')
   for text,keyword,want in [('Η Τράπεζα Κύπρου ανακοινώνει','τραπεζα κυπρου',True),('airline','AI',False),('Bank, of Cyprus','bank of cyprus',True)]:
    response=await ctx.post(base+'/rest/v1/rpc/clipping_phrase',data=json.dumps({'t':text,'k':keyword}));assert response.status==200;assert await response.json()==want;print('Phrase boundary/Greek normalisation passed')
  finally:
   for id in ids:await ctx.delete(base+'/rest/v1/clipping_lists?id=eq.'+id)
  await ctx.dispose()
asyncio.run(main())
