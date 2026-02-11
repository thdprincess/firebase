import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  updateProfile,
  deleteUser 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { auth } from "./firebase-config.js";

export const signUpUser = async (email, password, name) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(userCredential.user, { displayName: name });
  return userCredential.user;
};

export const loginUser = (email, password) => signInWithEmailAndPassword(auth, email, password);

export const logoutUser = () => signOut(auth);

// 회원탈퇴
export const withdrawUser = async () => {
  const user = auth.currentUser;
  if (!user) throw new Error("로그인된 사용자가 없습니다.");
  return await deleteUser(user);
};
