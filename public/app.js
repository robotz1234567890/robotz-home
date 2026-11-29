const SUPABASE_URL="https://hftgfldqmpnutxbcmfpd.supabase.co";
const SUPABASE_KEY="sb_publishable_MZYXksF_PO2r5BjW0yZVgQ_sePXfHPc";
const supabase=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
let signup=false;
const $=id=>document.getElementById(id);
function msg(x){$("message").textContent=x||""}
function mode(){
  $("name").parentElement.style.display=signup?"block":"none";
  $("submitBtn").textContent=signup?"Create account":"Sign in";
  $("signinTab").classList.toggle("active",!signup);
  $("signupTab").classList.toggle("active",signup);
}
$("signinTab").onclick=()=>{signup=false;mode()};
$("signupTab").onclick=()=>{signup=true;mode()};
$("authForm").onsubmit=async e=>{
  e.preventDefault();msg("Working...");
  const email=$("email").value.trim(),password=$("password").value;
  let r;
  if(signup){
    r=await supabase.auth.signUp({email,password,options:{data:{display_name:$("name").value.trim()}}});
  }else{
    r=await supabase.auth.signInWithPassword({email,password});
  }
  if(r.error)msg(r.error.message);
  else if(signup)msg("Account created! Your Robotz Member Number will appear after you verify your email and sign in.");
  else msg("Signed in.");
};
async function oauth(provider){
  msg("Opening "+provider+"...");
  const {error}=await supabase.auth.signInWithOAuth({provider,options:{redirectTo:window.location.origin+"/"}});
  if(error)msg(error.message);
}
$("google").onclick=()=>oauth("google");
$("facebook").onclick=()=>oauth("facebook");
$("signout").onclick=()=>supabase.auth.signOut();
async function render(user){
  if(user){
    $("authForm").classList.add("hidden");
    document.querySelector(".tabs").classList.add("hidden");
    document.querySelector(".oauth").classList.add("hidden");
    document.querySelector(".or").classList.add("hidden");
    $("account").classList.remove("hidden");
    $("accountInfo").textContent="Loading your Robotz Member Number…";
    const {data,error}=await supabase.from("profiles").select("member_number,display_name").eq("id",user.id).single();
    if(error){
      $("accountInfo").textContent=(user.email||"Signed in")+" · Member number is being assigned. Refresh in a moment.";
    }else{
      const displayName=data.display_name||user.user_metadata?.display_name||user.email||"Robotz member";
      $("accountInfo").innerHTML="";
      const name=document.createElement("div");name.textContent=displayName;
      const number=document.createElement("div");number.className="member-number";number.textContent="ROBOTZ MEMBER #"+data.member_number;
      $("accountInfo").append(name,number);
    }
    msg("");
  }else{
    $("authForm").classList.remove("hidden");
    document.querySelector(".tabs").classList.remove("hidden");
    document.querySelector(".oauth").classList.remove("hidden");
    document.querySelector(".or").classList.remove("hidden");
    $("account").classList.add("hidden");
  }
}
supabase.auth.onAuthStateChange((_,session)=>render(session?.user||null));
supabase.auth.getSession().then(({data})=>render(data.session?.user||null));
mode();