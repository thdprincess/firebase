import { auth } from "./firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import * as authService from "./auth-service.js";

$(function() {
  /**
   * [플래그 설정]
   * 가입 프로세스 중에는 onAuthStateChanged의 자동 리디렉션을 잠시 멈추기 위한 용도입니다.
   */
  let isSignupProcess = false;

  /**
   * [인증 상태 실시간 감시]
   * 유저의 로그인/로그아웃 상태가 변할 때마다 실행됩니다.
   */
  onAuthStateChanged(auth, async (user) => {
    const path = window.location.pathname;

    if (user) {
      /**
       * [데이터 동기화 보정]
       * 가입 직후 displayName이 즉시 반영되지 않을 수 있으므로, 
       * 이름 정보가 없다면 서버에서 최신 프로필을 다시 불러옵니다.
       */
      if (!user.displayName) {
        await user.reload(); 
      }

      // 화면 하단 UI 업데이트 함수 호출 (새로고침 없이 데이터 반영)
      updateUI(auth.currentUser.displayName, auth.currentUser.email);

      /**
       * [자동 리디렉션 관리]
       * 회원가입 진행 중일 때는 수동 이동(window.location.href)을 위해 자동 이동을 차단합니다.
       * 일반적인 로그인 상태에서 로그인/회원가입 페이지 접근 시에만 마이페이지로 이동시킵니다.
       */
      if (!isSignupProcess) {
        if (path.includes("login.html") || path.includes("signup.html")) {
          window.location.href = "mypage.html";
        }
      }
    } else {
      // 로그아웃 상태 시 UI 초기화 및 마이페이지 접근 차단
      updateUI(null, null);
      if (path.includes("mypage.html")) {
        $("body").hide(); // 보안을 위해 페이지 내용을 숨김
        window.location.href = "login.html";
      }
    }
  });

  /**
   * [UI 업데이트 함수]
   * 상단 네비게이션 및 마이페이지 내 사용자 정보를 화면에 출력합니다.
   */
  function updateUI(name, email) {
    if (name) {
      $("#userNameDisplay").text(`안녕하세요, ${name}님!`);
      $("#logoutButton").show();
      // userInfo 요소가 존재하는 페이지(마이페이지 등)에서만 정보를 출력합니다.
      if ($("#userInfo").length > 0) {
        $("#userInfo").html(`<p>사용자 이름: ${name}</p><p>메일주소: ${email}</p>`);
      }
    } else {
      $("#userNameDisplay").text("");
      $("#logoutButton").hide();
    }
  }

  /**
   * [회원가입 이벤트]
   */
  $("#signupForm").submit(async (e) => {
    e.preventDefault();
    
    // 가입 절차 시작 시 플래그를 true로 설정하여 감시자의 자동 이동을 막음
    isSignupProcess = true;

    try {
      await authService.signUpUser($("#email").val(), $("#password").val(), $("#name").val());
      alert("가입 완료!");
      // 가입 로직이 모두 끝난 후 수동으로 이동 (데이터 반영 보장)
      window.location.href = "mypage.html";
    } catch (err) { 
      isSignupProcess = false; // 에러 발생 시 플래그 원복
      alert("가입 실패: " + err.code); 
    }
  });

  /**
   * [로그인 이벤트]
   */
  $("#loginButton").on('click', async () => {
    try {
      await authService.loginUser($("#email").val(), $("#password").val());
      window.location.href = "mypage.html";
    } catch (err) { 
      alert("로그인 실패: 이메일 또는 비밀번호를 확인하세요."); 
    }
  });

  /**
   * [로그아웃 이벤트]
   */
  $("#logoutButton").on('click', () => authService.logoutUser());

  /**
   * [회원탈퇴 이벤트]
   * 보안에 민감한 작업이므로 재인증 에러 처리를 포함합니다.
   */
  $("#signOut").on('click', async function () {
    if (confirm("정말로 탈퇴하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) {
      try {
        await authService.withdrawUser();
        alert("회원탈퇴가 완료되었습니다. 이용해주셔서 감사합니다.");
        window.location.href = "index.html";
      } catch (err) {
        console.error(err);
        // 로그인한 지 오래된 경우 발생하는 에러 대응
        if (err.code === "auth/requires-recent-login") {
          alert("보안을 위해 다시 로그인한 후 즉시 탈퇴를 시도해주세요.");
          await authService.logoutUser();
          window.location.href = "login.html";
        } else {
          alert("탈퇴 처리 중 오류가 발생했습니다.");
        }
      }
    }
  });
});