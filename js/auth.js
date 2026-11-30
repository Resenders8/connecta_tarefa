
document.addEventListener("DOMContentLoaded", () => {

    // =========================
    // CADASTRO
    // =========================

    const formCadastro = document.getElementById("form-cadastro");

    if (formCadastro) {
        formCadastro.addEventListener("submit", async (event) => {
            event.preventDefault();

            const nome = formCadastro.nome.value.trim();
            const email = formCadastro.email.value.trim();
            const senha = formCadastro.senha.value;
            const confirmar = formCadastro.confirmar.value;

            const mensagem = document.getElementById("erro-cadastro");
            const botao = formCadastro.querySelector('button[type="submit"]');

            mensagem.className = "auth-erro";
            mensagem.textContent = "";

            if (!nome || !email || !senha || !confirmar) {
                mensagem.textContent = "Preencha todos os campos.";
                return;
            }

            if (senha.length < 6) {
                mensagem.textContent =
                    "A senha deve ter pelo menos 6 caracteres.";
                return;
            }

            if (senha !== confirmar) {
                mensagem.textContent = "As senhas não coincidem.";
                return;
            }

            botao.disabled = true;
            botao.textContent = "Criando conta...";

            try {
                const { data, error } =
                    await supabaseClient.auth.signUp({
                        email,
                        password: senha,
                        options: {
                            data: {
                                nome: nome
                            }
                        }
                    });

                if (error) throw error;

                mensagem.className = "auth-sucesso";
                mensagem.textContent =
                    "Cadastro realizado! Confira seu e-mail para confirmar a conta.";

                formCadastro.reset();

            } catch (error) {
                mensagem.className = "auth-erro";
                mensagem.textContent = error.message;

            } finally {
                botao.disabled = false;
                botao.textContent = "Criar conta";
            }
        });
    }


    // =========================
    // LOGIN
    // =========================

    const formLogin = document.getElementById("form-login");

    if (formLogin) {
        formLogin.addEventListener("submit", async (event) => {
            event.preventDefault();

            const email = formLogin.email.value.trim();
            const senha = formLogin.senha.value;

            const mensagem = document.getElementById("erro-login");
            const botao = formLogin.querySelector('button[type="submit"]');

            mensagem.className = "auth-erro";
            mensagem.textContent = "";

            if (!email || !senha) {
                mensagem.textContent =
                    "Informe seu e-mail e sua senha.";
                return;
            }

            botao.disabled = true;
            botao.textContent = "Entrando...";

            try {
                const { data, error } =
                    await supabaseClient.auth.signInWithPassword({
                        email,
                        password: senha
                    });

                if (error) throw error;

                mensagem.className = "auth-sucesso";
                mensagem.textContent = "Login realizado!";

                window.location.href = "contatos.html";

            } catch (error) {
                mensagem.className = "auth-erro";
                mensagem.textContent =
                    "E-mail ou senha inválidos. Confira os dados e tente novamente.";

            } finally {
                botao.disabled = false;
                botao.textContent = "Entrar";
            }
        });
    }

});
