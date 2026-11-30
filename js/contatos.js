
document.addEventListener("DOMContentLoaded", async () => {

    // ELEMENTOS DO HTML
    const lista = document.getElementById("lista");
    const modal = document.getElementById("modal");
    const form = document.getElementById("form-contato");

    const btnNovo = document.getElementById("btn-novo");
    const btnCancelar = document.getElementById("btn-cancelar");

    const busca = document.getElementById("busca");
    const contador = document.getElementById("contador");

    const vazio = document.getElementById("vazio");
    const vazioTitulo = document.getElementById("vazio-titulo");
    const vazioTexto = document.getElementById("vazio-texto");

    const erroModal = document.getElementById("modal-erro");

    let contatos = [];
    let filtroAtual = "todos";
    let usuario = null;


    // ============================
    // VERIFICAR USUÁRIO LOGADO
    // ============================

    const { data: sessao, error: erroSessao } =
        await supabaseClient.auth.getSession();

    if (erroSessao || !sessao.session) {
        window.location.href = "login.html";
        return;
    }

    usuario = sessao.session.user;


    // ============================
    // ABRIR MODAL
    // ============================

    btnNovo.addEventListener("click", () => {
        form.reset();

        erroModal.textContent = "";

        modal.showModal();

        form.nome.focus();
    });


    // ============================
    // FECHAR MODAL
    // ============================

    btnCancelar.addEventListener("click", () => {
        modal.close();
        form.reset();
        erroModal.textContent = "";
    });

    // Fecha ao clicar fora do formulário
    modal.addEventListener("click", (event) => {
        if (event.target === modal) {
            modal.close();
        }
    });


    // ============================
    // CADASTRAR CONTATO
    // ============================

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const nome = form.nome.value.trim();
        const telefone = form.telefone.value.trim();
        const email = form.email.value.trim();
        const categoria = form.categoria.value;

        erroModal.textContent = "";

        if (!nome) {
            erroModal.textContent = "Digite o nome do contato.";
            return;
        }

        const botaoSalvar =
            form.querySelector('button[type="submit"]');

        botaoSalvar.disabled = true;
        botaoSalvar.textContent = "Salvando...";

        try {

            const { error } = await supabaseClient
                .from("contatos")
                .insert({
                    user_id: usuario.id,
                    nome: nome,
                    telefone: telefone || null,
                    email: email || null,
                    categoria: categoria,
                    favorito: false
                });

            if (error) {
                throw error;
            }

            modal.close();
            form.reset();

            await carregarContatos();

        } catch (error) {

            console.error("Erro ao cadastrar contato:", error);

            erroModal.textContent =
                "Não foi possível salvar o contato. " + error.message;

        } finally {

            botaoSalvar.disabled = false;
            botaoSalvar.textContent = "Salvar contato";
        }
    });


    // ============================
    // BUSCAR CONTATOS
    // ============================

    busca.addEventListener("input", () => {
        renderizarContatos();
    });


    // ============================
    // FILTROS
    // ============================

    const botoesFiltro = document.querySelectorAll(".chip");

    botoesFiltro.forEach((botao) => {

        botao.addEventListener("click", () => {

            botoesFiltro.forEach((b) => b.classList.remove("active"));

            botao.classList.add("active");

            filtroAtual = botao.dataset.filtro;

            renderizarContatos();
        });
    });


    // ============================
    // CARREGAR DO SUPABASE
    // ============================

    async function carregarContatos() {

        contador.textContent = "Carregando contatos...";

        const { data, error } = await supabaseClient
            .from("contatos")
            .select("*")
            .eq("user_id", usuario.id)
            .order("nome", { ascending: true });

        if (error) {
            console.error(error);
            contador.textContent = "Erro ao carregar contatos.";
            return;
        }

        contatos = data || [];

        renderizarContatos();
    }


    // ============================
    // RENDERIZAR CONTATOS
    // ============================

    function renderizarContatos() {

        lista.innerHTML = "";

        const termo = busca.value.trim().toLowerCase();

        let filtrados = contatos.filter((contato) => {

            const correspondeBusca =
                contato.nome.toLowerCase().includes(termo) ||
                (contato.email || "").toLowerCase().includes(termo) ||
                (contato.telefone || "").toLowerCase().includes(termo);

            const correspondeFiltro =
                filtroAtual === "todos" ||
                (filtroAtual === "favoritos" && contato.favorito) ||
                contato.categoria === filtroAtual;

            return correspondeBusca && correspondeFiltro;
        });

        contador.textContent =
            `${filtrados.length} contato(s) encontrado(s)`;

        vazio.hidden = filtrados.length !== 0;

        if (filtrados.length === 0) {

            if (termo || filtroAtual !== "todos") {
                vazioTitulo.textContent = "Nenhum contato encontrado";
                vazioTexto.textContent =
                    "Tente mudar sua pesquisa ou filtro.";
            } else {
                vazioTitulo.textContent = "Nenhum contato por aqui";
                vazioTexto.textContent =
                    "Clique em Novo contato para adicionar o primeiro.";
            }

            return;
        }


        filtrados.forEach((contato) => {

            const card = document.createElement("article");
            card.className = "contato-card";

            // Cabeçalho
            const topo = document.createElement("div");
            topo.className = "contato-topo";

            const nome = document.createElement("h3");
            nome.textContent = contato.nome;

            const btnFavorito = document.createElement("button");
            btnFavorito.type = "button";
            btnFavorito.className = "btn-favorito";
            btnFavorito.textContent = contato.favorito ? "★" : "☆";
            btnFavorito.title = contato.favorito
                ? "Remover dos favoritos"
                : "Adicionar aos favoritos";

            btnFavorito.addEventListener("click", () => {
                alternarFavorito(contato);
            });

            topo.append(nome, btnFavorito);
            card.appendChild(topo);


            // Categoria
            const categoria = document.createElement("span");
            categoria.className = "contato-categoria";
            categoria.textContent = formatarCategoria(contato.categoria);

            card.appendChild(categoria);


            // Telefone
            if (contato.telefone) {
                const telefone = document.createElement("p");
                telefone.textContent = "☎ " + contato.telefone;
                card.appendChild(telefone);
            }


            // E-mail
            if (contato.email) {
                const email = document.createElement("p");
                email.textContent = "✉ " + contato.email;
                card.appendChild(email);
            }


            // Excluir
            const btnExcluir = document.createElement("button");
            btnExcluir.type = "button";
            btnExcluir.className = "btn-excluir";
            btnExcluir.textContent = "Excluir contato";

            btnExcluir.addEventListener("click", () => {
                excluirContato(contato.id);
            });

            card.appendChild(btnExcluir);

            lista.appendChild(card);
        });
    }


    // ============================
    // FORMATAR CATEGORIA
    // ============================

    function formatarCategoria(categoria) {

        const categorias = {
            familia: "Família",
            amigos: "Amigos",
            trabalho: "Trabalho",
            outros: "Outros"
        };

        return categorias[categoria] || "Outros";
    }


    // ============================
    // FAVORITAR
    // ============================

    async function alternarFavorito(contato) {

        const novoStatus = !contato.favorito;

        const { error } = await supabaseClient
            .from("contatos")
            .update({ favorito: novoStatus })
            .eq("id", contato.id)
            .eq("user_id", usuario.id);

        if (error) {
            alert("Não foi possível atualizar o favorito.");
            console.error(error);
            return;
        }

        await carregarContatos();
    }


    // ============================
    // EXCLUIR
    // ============================

    async function excluirContato(id) {

        const confirmar = confirm(
            "Tem certeza que deseja excluir este contato?"
        );

        if (!confirmar) return;

        const { error } = await supabaseClient
            .from("contatos")
            .delete()
            .eq("id", id)
            .eq("user_id", usuario.id);

        if (error) {
            alert("Erro ao excluir contato.");
            console.error(error);
            return;
        }

        await carregarContatos();
    }


    // ============================
    // INICIALIZAÇÃO
    // ============================

    await carregarContatos();

});
