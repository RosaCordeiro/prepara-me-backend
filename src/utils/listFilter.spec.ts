import { parseListFilter } from "./listFilter";

describe("parseListFilter", () => {
    it("transforma lista em JSON em array", () => {
        expect(parseListFilter('["Vendas","Loja D\'Oeste"]')).toEqual([
            "Vendas",
            "Loja D'Oeste",
        ]);
    });

    it("mantém texto simples como texto", () => {
        expect(parseListFilter("Vendas")).toBe("Vendas");
        expect(parseListFilter("[sem fechar")).toBe("[sem fechar");
    });

    it("trata vazio como sem filtro", () => {
        expect(parseListFilter(undefined)).toBeUndefined();
        expect(parseListFilter("")).toBeUndefined();
        expect(parseListFilter("[]")).toBeUndefined();
        expect(parseListFilter('["",null]')).toBeUndefined();
    });

    it("aceita parâmetro repetido na URL", () => {
        expect(parseListFilter(["A", "B"])).toEqual(["A", "B"]);
    });
});
