import {afterEach,describe,expect,it,vi} from 'vitest';
import {linkedinDocumentPost,linkedinDocumentUpload} from '../../supabase/functions/_shared/socialPublish';
declare global { var Deno: {env:{get:(key:string)=>string|undefined}}; }
afterEach(()=>vi.unstubAllGlobals());
describe('LinkedIn document publishing',()=>{
  it('uploads and checks processing before creating exactly one public document post',async()=>{
    vi.stubGlobal('Deno',{env:{get:()=> 'test-token'}});
    const fetch=vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({value:{document:'urn:li:document:123',uploadUrl:'https://www.linkedin.com/dms-uploads/test'}})))
      .mockResolvedValueOnce(new Response('',{status:201}))
      .mockResolvedValueOnce(new Response(JSON.stringify({status:'AVAILABLE'})))
      .mockResolvedValueOnce(new Response('',{status:201,headers:{'x-restli-id':'urn:li:share:456'}}));
    vi.stubGlobal('fetch',fetch);const reserved=vi.fn().mockResolvedValue(undefined);
    expect(await linkedinDocumentPost('urn:li:organization:1','Caption','Cyprus in Numbers',new Uint8Array([1]),reserved)).toBe('urn:li:share:456');
    expect(reserved).toHaveBeenCalledWith('urn:li:document:123');
    const posts=fetch.mock.calls.filter(([url])=>String(url).endsWith('/rest/posts'));expect(posts).toHaveLength(1);
    expect(JSON.parse(posts[0][1].body).content.media.id).toBe('urn:li:document:123');
  });
  it('does not post or retry after document processing fails',async()=>{
    vi.stubGlobal('Deno',{env:{get:()=> 'test-token'}});
    const fetch=vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({value:{document:'urn:li:document:123',uploadUrl:'https://www.linkedin.com/dms-uploads/test'}})))
      .mockResolvedValueOnce(new Response('',{status:201}))
      .mockResolvedValueOnce(new Response(JSON.stringify({status:'PROCESSING_FAILED'})));
    vi.stubGlobal('fetch',fetch);
    await expect(linkedinDocumentUpload('urn:li:organization:1',new Uint8Array([1]),async()=>{})).rejects.toThrow('processing failed');
    expect(fetch.mock.calls.some(([url])=>String(url).endsWith('/rest/posts'))).toBe(false);expect(fetch).toHaveBeenCalledTimes(3);
  });
  it('does not retry a public post whose outcome is ambiguous',async()=>{
    vi.stubGlobal('Deno',{env:{get:()=> 'test-token'}});
    const fetch=vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({value:{document:'urn:li:document:123',uploadUrl:'https://www.linkedin.com/dms-uploads/test'}})))
      .mockResolvedValueOnce(new Response('',{status:201})).mockResolvedValueOnce(new Response(JSON.stringify({status:'AVAILABLE'})))
      .mockRejectedValueOnce(new Error('network disconnected'));
    vi.stubGlobal('fetch',fetch);
    await expect(linkedinDocumentPost('urn:li:organization:1','Caption','Title',new Uint8Array([1]),async()=>{})).rejects.toThrow('network disconnected');
    expect(fetch.mock.calls.filter(([url])=>String(url).endsWith('/rest/posts'))).toHaveLength(1);
  });
});