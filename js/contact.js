/* KOCHI 연락처 — 여기 한 곳만 고치면 모든 페이지에 반영됩니다.

   비워 두면(''):  푸터에 "연락처 준비 중"이 나오고, 메일·전화 버튼과 "고객센터로 보내 주세요" 안내가 숨겨집니다.
                  "고객센터"나 "문의하기"를 누르면 그 자리에 "고객센터는 준비 중입니다."가 뜹니다.
   채워 넣으면:    버튼과 안내가 저절로 다시 나타나고, "고객센터"와 "문의하기"는 문의 구역으로 이동합니다. 이메일과 전화 중 하나만 적어도 됩니다.

   예) email: 'help@회사주소', partnerEmail: 'partner@회사주소', tel: '02-123-4567' */
window.KOCHI_CONTACT = {
  email: '',
  partnerEmail: '', // 파트너 문의용. 비우면 email 을 씁니다
  tel: '',
};

/* 화면이 그려지기 전에 표시 여부를 정합니다 (css/style.css 의 .if-contact 등) */
(({ email, tel }, root) => {
  root.classList.toggle('has-email', !!email);
  root.classList.toggle('has-tel', !!tel);
  root.classList.toggle('has-contact', !!(email || tel));
})(window.KOCHI_CONTACT, document.documentElement);
