//components/payment

//payment.component.ts
import { Component, OnInit } from '@angular/core';
import { PaymentService, Transaccion } from '../shared/payment.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';
import Chart from 'chart.js/auto';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.css'],
})
export class PaymentComponent implements OnInit {
  transacciones: Transaccion[] = [];
  nuevaTransaccion: Transaccion = {
    tipo: 'ingreso',
    descripcion: '',
    monto: 0,
    fecha: this.getFechaLocal()
  };

  totalIngresos: number = 0;
  totalEgresos: number = 0;
  saldo: number = 0;
  guardando = false;
  chart: any;
  ventasPorDia: { fecha: string, total: number }[] = [];

  constructor(private paymentService: PaymentService, private cdRef: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargarTransacciones();
    this.cargarVentasPorPedidos();
  }

  getFechaLocal(): string {
    const ahora = new Date();
    const offsetMs = ahora.getTimezoneOffset() * 60000;
    const localISOTime = new Date(ahora.getTime() - offsetMs).toISOString();
    return localISOTime.substring(0, 10);
  }

  cargarVentasPorPedidos(): void {
    this.paymentService.obtenerVentasPorFecha().subscribe((data) => {
      this.ventasPorDia = data;
      this.generarGraficoVentasPedidos();
    });
  }

  generarGraficoIngresosMensuales(): void {
    const canvas = document.getElementById('graficoIngresos') as HTMLCanvasElement;
    if (!canvas) return;

    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = hoy.getMonth(); // 0-indexed
    const diasMes = new Date(anio, mes + 1, 0).getDate();

    const etiquetas = Array.from({ length: diasMes }, (_, i) => `${i + 1}`);
    const ingresosPorDia = Array(diasMes).fill(0);
    const egresosPorDia = Array(diasMes).fill(0);

    this.transacciones.forEach(t => {
      const [anioStr, mesStr, diaStr] = t.fecha.split('-');
      const mesTransaccion = parseInt(mesStr, 10) - 1;
      const anioTransaccion = parseInt(anioStr, 10);

      if (mesTransaccion === mes && anioTransaccion === anio) {
        const dia = parseInt(diaStr, 10) - 1;
        if (t.tipo === 'ingreso') ingresosPorDia[dia] += t.monto;
        if (t.tipo === 'egreso') egresosPorDia[dia] += t.monto;
      }
    });

    const chartExistente = Chart.getChart(canvas);
    if (chartExistente) chartExistente.destroy();

    new Chart(canvas, {
      type: 'bar',
      data: {
        labels: etiquetas,
        datasets: [
          {
            label: 'Ingresos',
            data: ingresosPorDia,
            backgroundColor: 'rgba(76, 175, 80, 0.6)', // verde
            borderColor: '#388e3c',
            borderWidth: 1
          },
          {
            label: 'Egresos',
            data: egresosPorDia,
            backgroundColor: 'rgba(244, 67, 54, 0.6)', // rojo
            borderColor: '#d32f2f',
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            stacked: false, // 🔑 barras separadas
            title: {
              display: true,
              text: 'Día del Mes',
              font: { size: 14 }
            }
          },
          y: {
            beginAtZero: true,
            suggestedMax: Math.max(...ingresosPorDia, ...egresosPorDia, 50),
            stacked: false, // 🔑 barras separadas
            title: {
              display: true,
              text: 'Soles (S/)',
              font: { size: 14 }
            }
          }
        },
        plugins: {
          legend: { display: true },
          tooltip: {
            callbacks: {
              label: context => `S/ ${context.parsed.y.toFixed(2)}`
            }
          }
        }
      }
    });
  }

  generarGraficoVentasPedidos(): void {
    const canvas = document.getElementById('graficoVentas') as HTMLCanvasElement;
    if (!canvas) return;

    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = hoy.getMonth(); // 0-indexed
    const diasMes = new Date(anio, mes + 1, 0).getDate(); // total de días del mes

    const etiquetas = Array.from({ length: diasMes }, (_, i) => `${i + 1}`);
    const ventasPorDia = Array(diasMes).fill(0);

    this.ventasPorDia.forEach(v => {
      const [anioStr, mesStr, diaStr] = v.fecha.split('-');
      const dia = parseInt(diaStr, 10);
      ventasPorDia[dia - 1] = v.total;
    });

    const chartExistente = Chart.getChart(canvas);
    if (chartExistente) chartExistente.destroy();

    new Chart(canvas, {
      type: 'bar',
      data: {
        labels: etiquetas,
        datasets: [{
          label: 'Ventas del mes',
          data: ventasPorDia,
          backgroundColor: 'rgba(33, 150, 243, 0.6)',
          borderColor: '#1976d2',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            suggestedMax: Math.max(...ventasPorDia, 50),
            title: {
              display: true,
              text: 'Soles (S/)',
              font: { size: 14 }
            }
          },
          x: {
            title: {
              display: true,
              text: 'Día del Mes',
              font: { size: 14 }
            }
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: context => `S/ ${context.parsed.y.toFixed(2)}`
            }
          }
        }
      }
    });
  }


  cargarTransacciones(): void {
    this.paymentService.obtenerTransacciones().subscribe((data) => {
      this.transacciones = data;
      this.calcularTotales();
      this.generarGraficoIngresosMensuales();
      this.cdRef.detectChanges(); // 💡 Forzar actualización del DOM
    });
  }

  agregarTransaccion(): void {
    if (this.guardando) return;
    this.guardando = true;

    this.paymentService.agregarTransaccion(this.nuevaTransaccion).subscribe(() => {
      this.cargarTransacciones();
      this.nuevaTransaccion = {
        tipo: 'ingreso',
        descripcion: '',
        monto: 0,
        fecha: this.getFechaLocal()
      };
      this.guardando = false;
    }, () => this.guardando = false);
  }

  eliminarTransaccion(id: number): void {
    this.paymentService.eliminarTransaccion(id).subscribe(() => {
      this.cargarTransacciones();
    });
  }

  calcularTotales(): void {
    this.totalIngresos = this.transacciones
      .filter((t) => t.tipo === 'ingreso')
      .reduce((acc, t) => acc + t.monto, 0);

    this.totalEgresos = this.transacciones
      .filter((t) => t.tipo === 'egreso')
      .reduce((acc, t) => acc + t.monto, 0);

    this.saldo = this.totalIngresos - this.totalEgresos;
  }
  
  exportarTransaccionesAExcel(): void {
    const hoja = this.transacciones.map(t => ({
      Fecha: t.fecha,
      Tipo: t.tipo,
      Descripción: t.descripcion,
      Monto: t.monto
    }));

    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(hoja);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Transacciones');

    const excelBuffer: any = XLSX.write(wb, {
      bookType: 'xlsx',
      type: 'array'
    });

    const data: Blob = new Blob([excelBuffer], {
      type: 'application/octet-stream'
    });

    FileSaver.saveAs(data, `Transacciones_${new Date().toISOString().slice(0,10)}.xlsx`);
  }
}
