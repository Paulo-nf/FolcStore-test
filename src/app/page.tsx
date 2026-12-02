"use client";

import { useEffect, useRef, useState } from "react";
import {
    Box, Button, Checkbox, Container, Field, Heading, HStack, Input, InputGroup, NativeSelect, SimpleGrid, Text, VStack,
} from "@chakra-ui/react";
import { LuSearch } from "react-icons/lu";
import { Product } from "@/types/product";
import { productService, type Categoria } from "@/services/productService";
import { FILTROS_INICIAIS, parametrosCatalogo, type FiltrosCatalogo, type OrdemCatalogo } from "@/services/filtrosCatalogo";
import { useCartStore } from "@/store/cartStore";
import { CategoryFilter } from "./components/CategoryFilter";
import { ProductList } from "./components/ProductList";

const ORDENACOES: { valor: OrdemCatalogo; rotulo: string }[] = [
    { valor: "recentes", rotulo: "Mais recentes" },
    { valor: "preco_asc", rotulo: "Menor preço" },
    { valor: "preco_desc", rotulo: "Maior preço" },
    { valor: "titulo", rotulo: "Nome (A–Z)" },
];

export default function Home() {
    const [produtos, setProdutos] = useState<Product[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [filtros, setFiltros] = useState<FiltrosCatalogo>(FILTROS_INICIAIS);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    // Só a resposta da consulta mais recente atualiza a tela.
    const consultaAtual = useRef(0);

    const addItem = useCartStore((state) => state.addItem);
    const { params, erro: erroFiltro } = parametrosCatalogo(filtros);
    const chaveConsulta = JSON.stringify(params);

    useEffect(() => {
        productService.getCategoriasComId().then(setCategorias).catch(() => setCategorias([]));
    }, []);

    // Os filtros vão para o backend; a espera de 300 ms evita uma consulta por tecla.
    useEffect(() => {
        if (erroFiltro) return;
        const consulta = ++consultaAtual.current;
        const espera = setTimeout(async () => {
            setIsLoading(true);
            setError(null);
            try {
                const dados = await productService.buscarCatalogo(JSON.parse(chaveConsulta));
                if (consulta === consultaAtual.current) setProdutos(dados);
            } catch (err) {
                if (consulta === consultaAtual.current) setError("Não foi possível carregar os produtos. Verifique se a API está rodando.");
                console.error(err);
            } finally {
                if (consulta === consultaAtual.current) setIsLoading(false);
            }
        }, 300);
        return () => clearTimeout(espera);
    }, [chaveConsulta, erroFiltro]);

    function alterar<K extends keyof FiltrosCatalogo>(campo: K, valor: FiltrosCatalogo[K]) {
        setFiltros((atual) => ({ ...atual, [campo]: valor }));
    }

    const categoriaSelecionada = categorias.find((c) => c.id === filtros.categoriaId)?.nome ?? null;
    const temFiltro = JSON.stringify(filtros) !== JSON.stringify(FILTROS_INICIAIS);

    return (
        <Box minH="100vh">
            <Container maxW="1200px" py={8}>
                <VStack align="stretch" gap={6}>
                    <Box>
                        <Heading size="lg" mb={1}>
                            Nossos Produtos
                        </Heading>
                        <Text color="gray.500">
                            Encontre o que procura na nossa loja
                        </Text>
                    </Box>

                    <HStack
                        gap={0}
                        bg="accent.cream"
                        borderRadius="full"
                        p={1.5}
                        maxW="650px"
                        borderWidth="1px"
                        borderColor="neutral.border"
                    >
                        <InputGroup startElement={<LuSearch color="var(--chakra-colors-neutral-muted)" />} flex={1}>
                            <Input
                                aria-label="Buscar produtos"
                                placeholder="Buscar por nome ou descrição"
                                value={filtros.busca}
                                onChange={(e) => alterar("busca", e.target.value)}
                                variant="subtle"
                                bg="transparent"
                                border="none"
                                _focus={{ boxShadow: "none" }}
                            />
                        </InputGroup>
                    </HStack>

                    <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 6 }} gap={3} alignItems="end">
                        <Field.Root>
                            <Field.Label>Região</Field.Label>
                            <Input placeholder="Ex.: Caruaru" value={filtros.regiao}
                                onChange={(e) => alterar("regiao", e.target.value)} />
                        </Field.Root>
                        <Field.Root>
                            <Field.Label>Matéria-prima</Field.Label>
                            <Input placeholder="Ex.: argila" value={filtros.materiaPrima}
                                onChange={(e) => alterar("materiaPrima", e.target.value)} />
                        </Field.Root>
                        <Field.Root invalid={!!erroFiltro}>
                            <Field.Label>Preço mínimo (R$)</Field.Label>
                            <Input inputMode="decimal" placeholder="0,00" value={filtros.precoMin}
                                onChange={(e) => alterar("precoMin", e.target.value)} />
                        </Field.Root>
                        <Field.Root invalid={!!erroFiltro}>
                            <Field.Label>Preço máximo (R$)</Field.Label>
                            <Input inputMode="decimal" placeholder="0,00" value={filtros.precoMax}
                                onChange={(e) => alterar("precoMax", e.target.value)} />
                        </Field.Root>
                        <Field.Root>
                            <Field.Label>Ordenar por</Field.Label>
                            <NativeSelect.Root>
                                <NativeSelect.Field value={filtros.ordenar}
                                    onChange={(e) => alterar("ordenar", e.target.value as OrdemCatalogo)}>
                                    {ORDENACOES.map((o) => <option key={o.valor} value={o.valor}>{o.rotulo}</option>)}
                                </NativeSelect.Field>
                                <NativeSelect.Indicator />
                            </NativeSelect.Root>
                        </Field.Root>
                        <Checkbox.Root checked={filtros.apenasDisponiveis} pb={2}
                            onCheckedChange={(e) => alterar("apenasDisponiveis", !!e.checked)}>
                            <Checkbox.HiddenInput />
                            <Checkbox.Control />
                            <Checkbox.Label>Só com estoque</Checkbox.Label>
                        </Checkbox.Root>
                    </SimpleGrid>

                    {erroFiltro && <Text role="alert" color="red.600">{erroFiltro}</Text>}

                    <HStack justify="space-between" wrap="wrap">
                        <CategoryFilter
                            categories={categorias.map((c) => c.nome)}
                            selected={categoriaSelecionada}
                            onSelect={(nome) => alterar("categoriaId", categorias.find((c) => c.nome === nome)?.id ?? "")}
                        />
                        {temFiltro && (
                            <Button size="sm" variant="ghost" onClick={() => setFiltros(FILTROS_INICIAIS)}>
                                Limpar filtros
                            </Button>
                        )}
                    </HStack>

                    <ProductList
                        products={produtos}
                        isLoading={isLoading}
                        error={error}
                        onAddToCart={addItem}
                    />
                </VStack>
            </Container>
        </Box>
    );
}
