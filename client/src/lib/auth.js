export function setSession(token) {
  localStorage.setItem("token", token);
}
export function clearSession() {
  localStorage.removeItem("token");
}
export function isAuthed() {
  return !!localStorage.getItem("token");
}
