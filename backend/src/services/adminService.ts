import PDFDocument from 'pdfkit';
import { Response } from 'express';
import { adminRepository } from '../repositories/adminRepository';

export const adminService = {
  obterResumoDashboard() {
    return adminRepository.buscarNumerosDashboard();
  },

  obterLogs(pagina = 1) {
    return adminRepository.listarLogs(pagina, 15);
  },

  async gerarRelatorioPdf(res: Response) {
    const resumo = await adminRepository.buscarNumerosDashboard();
    const pedidos = await adminRepository.buscarPedidosRelatorio();

    const doc = new PDFDocument({ margin: 40 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="relatorio-pixelvault.pdf"');

    doc.pipe(res);

    doc.fontSize(18).text('PIXELVAULT - RELATÓRIO GERENCIAL DE VENDAS', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(10).text(`Emitido em: ${new Date().toLocaleString('pt-BR')}`, { align: 'center' });
    doc.moveDown(1.5);

    doc.fontSize(13).text('Resumo Geral do Sistema');
    doc.fontSize(11).text(`• Faturamento Aprovado: R$ ${resumo.faturamento_total.toFixed(2)}`);
    doc.text(`• Total de Pedidos Registrados: ${resumo.pedidos_whatsapp}`);
    doc.text(`• Produtos com Estoque Ativo: ${resumo.produtos_ativos}`);
    doc.text(`• Clientes Ativos: ${resumo.clientes_ativos}`);
    doc.moveDown(1.5);

    doc.fontSize(13).text('Últimos Pedidos');
    doc.moveDown(0.5);

    for (const p of pedidos) {
      const dataStr = new Date(p.criado_em).toLocaleDateString('pt-BR');
      const nomesItens = p.itens.map((i: any) => `${i.quantidade}x ${i.produto.nome}`).join(', ');
      doc
        .fontSize(10)
        .text(
          `#PV-${p.id} | ${dataStr} | Cliente: ${p.usuario.nome} | ${p.forma_pagamento.toUpperCase()} | Status: ${p.status.toUpperCase()} | R$ ${Number(p.valor_total).toFixed(2)}`
        );
      doc.fontSize(9).fillColor('#555555').text(`   Itens: ${nomesItens}`).fillColor('#000000');
      doc.moveDown(0.4);
    }

    doc.end();
  },
};