// Importa a classe do arquivo de implementação
import { AbrigoAnimais } from "./abrigo-animais";

describe("Abrigo de Animais", () => {
    test("Deve rejeitar animal inválido", () => {
        const resultado = new AbrigoAnimais().encontraPessoas(
            "CAIXA,RATO",
            "RATO,BOLA",
            "Lulu" // Animal não existente no registro
        );
        expect(resultado.erro).toBe("Animal inválido");
        expect(resultado.lista).toBeFalsy();
    });

    test("Deve encontrar pessoa para um animal", () => {
        const resultado = new AbrigoAnimais().encontraPessoas(
            "RATO,BOLA", // Pessoa 1 pode adotar Rex (ordem correta)
            "RATO,NOVELO", // Pessoa 2 não pode adotar Fofo (ordem incorreta)
            "Rex,Fofo"
        );
        expect(resultado.lista[0]).toBe("Rex - pessoa 1");
        expect(resultado.lista[1]).toBe("Fofo - abrigo");
    });

    test("Deve encontrar pessoa para um animal intercalando brinquedos", () => {
        // Pessoa 1: ["BOLA", "LASER"] - Pode adotar Mimi? Não (ordem é "BOLA", "LASER") - Regra do gato: conflito se P2 puder.
        // Pessoa 2: ["BOLA", "NOVELO", "RATO", "LASER"] - Pode adotar Mimi? Não (ordem é "BOLA", "LASER"). Pode adotar Fofo? Sim (subsequência "BOLA", "RATO", "LASER")
        const resultado = new AbrigoAnimais().encontraPessoas(
            "BOLA,LASER",
            "BOLA,NOVELO,RATO,LASER",
            "Mimi,Fofo,Rex,Bola"
        );

        // Mimi: P1 não pode (ordem BOLA, LASER é requisito, P1 tem BOLA, LASER). Espera...
        // Deixe-me re-executar a lógica de 'podeAdotar' para P1 e Mimi:
        // favs = ["BOLA", "LASER"]
        // lista = ["BOLA", "LASER"]
        // Loop: brinquedo = "BOLA", indiceFavorito = 0. Match. indiceFavorito = 1.
        // Loop: brinquedo = "LASER", indiceFavorito = 1. Match. indiceFavorito = 2.
        // Retorno: indiceFavorito === favs.length (2 === 2) -> True. P1 PODE adotar Mimi.

        // Re-executar para P2 e Mimi:
        // favs = ["BOLA", "LASER"]
        // lista = ["BOLA", "NOVELO", "RATO", "LASER"]
        // Loop: brinquedo = "BOLA", indiceFavorito = 0. Match. indiceFavorito = 1.
        // Loop: brinquedo = "NOVELO", indiceFavorito = 1. No match (esperando "LASER").
        // Loop: brinquedo = "RATO", indiceFavorito = 1. No match.
        // Loop: brinquedo = "LASER", indiceFavorito = 1. Match. indiceFavorito = 2.
        // Retorno: indiceFavorito === favs.length (2 === 2) -> True. P2 PODE adotar Mimi.

        // Regra do Gato ("Mimi"): Se p1PodeAdotar && p2PodeAdotar -> dono = "abrigo". Correto.
        expect(resultado.lista[0]).toBe("Mimi - abrigo");
        
        // Fofo: P1 não pode (requisito ["BOLA", "RATO", "LASER"], P1 tem ["BOLA", "LASER"]).
        // Fofo: P2 pode (requisito ["BOLA", "RATO", "LASER"], P2 tem ["BOLA", "NOVELO", "RATO", "LASER"]). Correto.
        expect(resultado.lista[1]).toBe("Fofo - pessoa 2");
        expect(resultado.lista[2]).toBe("Rex - abrigo"); // P1 e P2 não têm brinquedos na ordem de Rex ["RATO", "BOLA"]
        expect(resultado.lista[3]).toBe("Bola - abrigo"); // P1 e P2 não têm brinquedos de Bola ["CAIXA", "NOVELO"]
        expect(resultado.lista.length).toBe(4);
        expect(resultado.erro).toBeFalsy();
    });
});

describe("Abrigo de Animais - testes extras", () => {
    let abrigo;

    beforeEach(() => {
        abrigo = new AbrigoAnimais();
    });

    test("Deve retornar erro para animal inválido na ordem", () => {
        const resultado = abrigo.encontraPessoas(
            "BOLA,RATO",
            "LASER",
            "Rex, FakeAnimal"
        );
        expect(resultado).toEqual({ erro: "Animal inválido" });
    });

    test("Deve retornar erro para animal repetido na ordem", () => {
        const resultado = abrigo.encontraPessoas(
            "BOLA,RATO",
            "LASER",
            "Rex,Rex"
        );
        expect(resultado).toEqual({
            erro: "Animal selecionado mais de uma vez",
        });
    });

    test("Deve retonar erro para brinquedo inválido em brinquedosPessoa1", () => {
        const resultado = abrigo.encontraPessoas(
            "BOLA,RATOZINHO", // RATOZINHO é inválido
            "LASER",
            "Rex,Mimi"
        );
        expect(resultado).toEqual({ erro: "Brinquedo inválido" });
    });

    test("Deve retornar erro para brinquedo repetido em brinquedosPessoa2", () => {
        const resultado = abrigo.encontraPessoas(
            "BOLA,RATO",
            "LASER,LASER", // LASER repetido
            "Rex,Mimi"
        );
        expect(resultado).toEqual({
            erro: "Brinquedo selecionado mais de uma vez",
        });
    });

    test("Pessoa 1 adota um animal quando possui brinquedos favoritos na ordem correta", () => {
        const resultado = abrigo.encontraPessoas(
            "RATO,BOLA", // Ordem correta para Rex
            "BOLA,RATO",
            "Rex"
        );
        expect(resultado.lista).toContain("Rex - pessoa 1");
    });

    test("Pessoa 2 adota um animal quando possui brinquedos favoritos na ordem correta", () => {
        const resultado = abrigo.encontraPessoas(
            "LASER", // P1 não pode adotar Rex
            "RATO,BOLA", // P2 pode adotar Rex
            "Rex"
        );
        expect(resultado.lista).toContain("Rex - pessoa 2");
    });

    test("Ninguém adota se brinquedos não estão na ordem correta", () => {
        const resultado = abrigo.encontraPessoas(
            "BOLA,RATO", // Ordem incorreta para Rex
            "BOLA,RATO", // Ordem incorreta para Rex
            "Rex"
        );
        expect(resultado.lista).toContain("Rex - abrigo");
    });

    test("Animal Loco só pode ser adotado se pessoa já adotou pelo menos 1 animal e possui brinquedo favorito", () => {
        // Teste 1: Tem o brinquedo, mas não tem adoção prévia.
        const resultado1 = abrigo.encontraPessoas("SKATE", "", "Loco");
        expect(resultado1.lista).toContain("Loco - abrigo");

        // Teste 2: Adota Rex primeiro, depois Loco aparece na fila.
        const resultado2 = abrigo.encontraPessoas(
            "RATO,BOLA,SKATE", // P1 adota Rex, P1 tem SKATE para Loco
            "",
            "Rex,Loco"
        );
        expect(resultado2.lista).toContain("Rex - pessoa 1");
        expect(resultado2.lista).toContain("Loco - pessoa 1");
    });

    test("Pessoa não pode adotar mais de três animais", () => {
        const brinquedosPessoa1 = "RATO,BOLA,CAIXA,NOVELO,LASER,SKATE"; // Brinquedos para quase tudo
        const brinquedosPessoa2 = "LASER";

        // Ordem: Rex (P1), Mimi (P1), Fofo (P1), Zero (P1 - falha limite), Bola (P1 - falha limite), Bebe (P1 - falha limite), Loco (P1 - falha limite)
        // P1 Adoções: Rex (Cão), Bola (Cão), Bebe (Cão). Limite atingido (3).
        // A lógica de prioridade do gato (Mimi, Fofo, Zero) faria com que P1 adotasse se P2 não pudesse.
        // Vamos rastrear:
        // 1. Rex (cão): P1 pode. AdotadosP1 = ["Rex"]. (1)
        // 2. Mimi (gato): P1 pode (RATO,BOLA,CAIXA,NOVELO,LASER -> BOLA,LASER está na lista, mas a regra de ordem é aplicada).
        //    Revisão da regra `podeAdotar` para P1 e Mimi ["BOLA", "LASER"]:
        //    Lista P1: ["RATO", "BOLA", "CAIXA", "NOVELO", "LASER"]
        //    Iteração 1 (RATO): `indiceFavorito` = 0. Sem match.
        //    Iteração 2 (BOLA): `indiceFavorito` = 0. Match com favs[0]. `indiceFavorito` = 1.
        //    Iteração 3 (CAIXA): `indiceFavorito` = 1. Sem match.
        //    Iteração 4 (NOVELO): `indiceFavorito` = 1. Sem match.
        //    Iteração 5 (LASER): `indiceFavorito` = 1. Match com favs[1]. `indiceFavorito` = 2.
        //    P1 PODE adotar Mimi. P2 não pode. AdotadosP1 = ["Rex", "Mimi"]. (2)
        // 3. Fofo (gato): P1 pode (Requisito: BOLA, RATO, LASER).
        //    Lista P1: ["RATO", "BOLA", "CAIXA", "NOVELO", "LASER"]
        //    Iteração 1 (RATO): `indiceFavorito` = 0 (esperando BOLA). Sem match.
        //    Iteração 2 (BOLA): `indiceFavorito` = 0. Match com favs[0]. `indiceFavorito` = 1.
        //    Iteração 3 (CAIXA): `indiceFavorito` = 1 (esperando RATO). Sem match.
        //    Iteração 4 (NOVELO): `indiceFavorito` = 1. Sem match.
        //    Iteração 5 (LASER): `indiceFavorito` = 1 (esperando RATO). Sem match.
        //    P1 NÃO PODE adotar Fofo pela regra de ordem. Fofo fica no abrigo.

        // Vamos redefinir a lista de brinquedos da P1 para garantir 3 adoções fáceis para testar o limite.
        // P1 Brinquedos: "RATO,BOLA,CAIXA,NOVELO" -> Adota Rex (RATO, BOLA) e Bola (CAIXA, NOVELO)
        // P1 Brinquedos: "LASER,RATO,BOLA" -> Adota Bebe (LASER, RATO, BOLA)
        // Vamos usar os brinquedos do teste original: brinquedosPessoa1 = "RATO,BOLA,CAIXA,NOVELO,LASER,SKATE";
        // Ordem: "Rex,Mimi,Fofo,Zero,Bola,Bebe,Loco";

        // Vamos recalcular as adoções P1 com base na ordem e brinquedos do teste:
        const ordemAnimais = "Rex,Mimi,Fofo,Zero,Bola,Bebe,Loco";
        const abrigo = new AbrigoAnimais();
        const resultado = abrigo.encontraPessoas(
            brinquedosPessoa1,
            brinquedosPessoa2,
            ordemAnimais
        );

        // 1. Rex (cão) | Req: ["RATO", "BOLA"] | P1: ["RATO", "BOLA", ...] -> Match. P1 adota. (Total P1: 1)
        // 2. Mimi (gato) | Req: ["BOLA", "LASER"] | P1: ["RATO", "BOLA", "CAIXA", "NOVELO", "LASER", "SKATE"]
        //    - P1 pode? BOLA (match) -> LASER (match). Sim.
        //    - P2 pode? Req: ["BOLA", "LASER"] | P2: ["LASER"]. Não.
        //    - P1 adota Mimi. (Total P1: 2)
        // 3. Fofo (gato) | Req: ["BOLA", "RATO", "LASER"] | P1: ["RATO", "BOLA", "CAIXA", "NOVELO", "LASER", "SKATE"]
        //    - P1 pode? BOLA (match) -> RATO (não) -> LASER. Não. (RATO vem antes de BOLA na lista de P1)
        //    - Fofo fica no abrigo.
        // 4. Zero (gato) | Req: ["RATO", "BOLA"] | P1: ["RATO", "BOLA", ...] -> Match. P1 adota. (Total P1: 3)
        // 5. Bola (cão) | Req: ["CAIXA", "NOVELO"] | P1: ["...NOVELO..."] -> P1 pode.
        //    - Limite de P1 atingido (3). P1 não pode mais adotar.
        //    - Bola fica no abrigo.

        const adotadosPessoa1 = resultado.lista.filter((item) =>
            item.includes("pessoa 1")
        );

        expect(adotadosPessoa1.length).toBeLessThanOrEqual(3);
        // Com base no rastreamento acima, o número exato deve ser 3.
        expect(adotadosPessoa1.length).toBe(3); 
        expect(adotadosPessoa1.map(a => a.split(' ')[0])).toEqual(["Rex", "Mimi", "Zero"]);
    });
});