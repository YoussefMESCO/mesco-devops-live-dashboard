import { getAnalytics } from "@/lib/azure-devops";
import type { DateField } from "@/lib/period";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=60;
export async function GET(request:Request){
  try{
    const {searchParams}=new URL(request.url);
    const dateField=searchParams.get("dateField") as DateField|null;
    const from=searchParams.get("from");
    const to=searchParams.get("to");
    return Response.json(await getAnalytics({dateField,range:from&&to?{from,to}:null}),{headers:{"Cache-Control":"s-maxage=120, stale-while-revalidate=600"}});
  }catch(error){console.error(error);return Response.json({error:error instanceof Error?error.message:"Unknown error"},{status:500});}
}
