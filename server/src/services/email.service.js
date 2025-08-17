export async function sendEmail(to, subject, html) {
  console.log("Email->", { to, subject }); // integrate provider
  return true;
}
