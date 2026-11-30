// ==========================================
// CONNECTA - MENU DE NAVEGAÇÃO
// ==========================================

const btnMenu = document.getElementById("btn-menu");
const nav = document.getElementById("main-nav");

if (btnMenu && nav) {

    function setMenu(open) {
        nav.classList.toggle("open", open);
        btnMenu.setAttribute("aria-expanded", String(open));
        btnMenu.setAttribute(
            "aria-label",
            open ? "Fechar menu" : "Abrir menu"
        );
    }

    btnMenu.addEventListener("click", () => {
        setMenu(!nav.classList.contains("open"));
    });

    nav.addEventListener("click", (e) => {
        if (e.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") setMenu(false);
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 820) setMenu(false);
    });
}