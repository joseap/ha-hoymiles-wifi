/**
 * Hoymiles Flow Card v5 — réplica del diagrama de la web S-Miles Cloud.
 *
 * Layout tipo web: nodos en las cuatro esquinas (iconos oficiales extraídos
 * del iconfont de la web: guangfuban, dianwang, fuzai, dianchi3, inverter),
 * inversor al centro y líneas ortogonales en estrella.
 *
 * Fuentes de datos (modo local o nube), ver cabeceras anteriores:
 *  - local: power_flows.* (sensores power_flow.* de la DTU vía hoymiles_wifi)
 *  - nube:  entity (sensor Energy Flows de hoymiles_cloud, aristas `flows`)
 */

const NODES = {
  pv:   { x: 100, y: 70,  color: '#2FC774', icon: 'guangfuban' },
  grid: { x: 540, y: 70,  color: '#FA962F', icon: 'dianwang' },
  batt: { x: 100, y: 310, color: '#5EAFFF', icon: 'dianchi3' },
  load: { x: 540, y: 310, color: '#FF5765', icon: 'fuzai' },
};
const R = 36;            // radio de los círculos de nodo
const BUS_TOP = 170;     // bus horizontal superior
const BUS_BOT = 210;     // bus horizontal inferior
const BOX_X = 296, BOX_Y = 166, BOX_W = 48, BOX_H = 48;
const IDLE_COLOR = '#d8dee9';
const DEFAULT_LABEL_FONT_SIZE = 20;  // tamaño por defecto (px) de los números de los nodos

const NODE_BY_API_ID = { 4: 'pv', 1: 'load', 10: 'batt', 2: 'grid' };

function routePath(n) {
  const { x, y } = NODES[n];
  const top = n === 'pv' || n === 'grid';
  const sy = top ? y + R : y - R;
  const bus = top ? BUS_TOP : BUS_BOT;
  const dirV = top ? 1 : -1;
  const dirH = x < 320 ? 1 : -1;
  const ex = x < 320 ? BOX_X : BOX_X + BOX_W;
  return `M ${x} ${sy} V ${bus - dirV * 10} Q ${x} ${bus} ${x + dirH * 10} ${bus} H ${ex}`;
}

function fmtPower(w) {
  const a = Math.abs(w || 0);
  return a >= 1000 ? (a / 1000).toFixed(2) + ' kW' : Math.round(a) + ' W';
}

const ICON_SYMBOLS = `<symbol id="icon-guangfuban" viewBox="0 0 1025 1024"><path fill="currentColor" d="M879.3 741.1H159l-0.8-0.1c-15.9-1.8-31-6.7-44.9-14.4-14-7.8-26-18.1-35.7-30.7l-0.4-0.6-0.4-0.6c-9.4-15.1-15.7-32.5-18-50.4-2.3-17.9-0.9-35.7 4.3-53l0.2-0.9C76 526.7 111 383.8 129.8 307.1l1.1-4.4c1.9-7.7 3.6-14.8 5.2-21 1.4-5.7 2.6-10.6 3.6-14.8v-0.2c0.7-2.6 1.2-4.9 1.7-6.9 0.3-1.2 0.6-2.3 0.8-3.3l0.3-1.5c0.1-0.4 0.2-0.8 0.3-1.1 0-0.2 0.1-0.4 0.1-0.6 0-0.2 0.1-0.4 0.1-0.5v-2.2l1.1-2.6c8.7-21.4 23.3-40 42-53.6 19.7-14.2 42.8-22.4 66.8-23.8h539.9c24.1 1.3 47 9.7 66.2 24.5 19.1 14.8 32.8 34.7 39.7 57.4l0.3 0.9L973.1 577l0.6-0.1 3 13.6c7.7 34.6 2.1 70.8-15.5 101.9l-0.3 0.5-0.3 0.5c-9.1 13.3-21.3 24.6-35 32.6-13.8 8.2-29.1 13.2-45.5 15l-0.8 0.1z m-718.7-28.4h717.1c12-1.4 23.2-5.1 33.3-11.1l0.1-0.1c10-5.8 18.8-14 25.6-23.7 12.3-21.9 17.1-46.9 13.9-71.4l-79.4-345.9c-5.2-16.9-15.5-31.7-29.8-42.7-14.4-11.2-31.7-17.6-49.9-18.6H254.1c-18.5 1.1-36.2 7.5-51.4 18.4a95.731 95.731 0 0 0-31.6 39.4v0.2c0 0.2-0.1 0.4-0.1 0.6-0.1 1.2-0.4 2.1-0.5 2.7-0.1 0.3-0.1 0.6-0.2 0.9-0.1 0.6-0.3 1.3-0.5 2.1-0.2 0.9-0.5 1.9-0.7 3-0.5 2-1.1 4.5-1.8 7.2-1 4.2-2.2 9.2-3.6 14.8-1.5 6.2-3.3 13.2-5.1 20.9l-1.1 4.4c-18.7 76.4-53.6 218.4-66.3 281.8l-0.4 2.2-0.3 0.9c-4.2 13.6-5.4 27.7-3.6 41.9 1.8 13.6 6.5 26.9 13.6 38.4 7.3 9.3 16.3 16.9 26.6 22.7 10.4 5.8 21.6 9.5 33.5 11z m-17.8-457.4z m0.1-0.7z"/><path fill="currentColor" d="M190.2 473.7z m294.2 1.1c2.3 2.6 3.6 6 3.6 9.5v122.9c0 4-1.6 7.7-4.5 10.4L463 636.5c-2.6 2.4-6.1 3.8-9.7 3.8H190c-4.4 0-8.5-2-11.2-5.5l-18.1-23.3c-0.1-0.2-0.2-0.4-0.1-0.5l28.1-129.2 35.5-30.5c2.6-2.2 5.9-3.4 9.3-3.4H454c4.1 0 7.9 1.7 10.6 4.8l19.8 22.1M176 473.7z m672.2 7.4l27.1 124.7c0.9 4.1-0.1 8.4-2.7 11.7l-14.2 18.3c-2.7 3.5-6.8 5.5-11.2 5.5H583.9c-3.6 0-7.1-1.4-9.7-3.8l-20.3-18.9c-2.9-2.7-4.5-6.5-4.5-10.4V484.3c0-3.5 1.3-6.9 3.6-9.5l19.8-22.2c2.7-3 6.6-4.8 10.6-4.8H804c3.4 0 6.6 1.2 9.2 3.4l35 29.9zM263.6 254.9c2.3-1.5 4.9-2.2 7.6-2.2h189.9c3.5 0 6.8 1.3 9.4 3.6l12.5 11c3.1 2.7 4.8 6.6 4.8 10.7v91.7c0 3.8-1.5 7.5-4.2 10.1L468.1 395c-2.7 2.6-6.2 4.1-10 4.1H237.3c-4.4 0-8.6-2.1-11.3-5.6l-10-13.1c-2.6-3.4-3.5-7.7-2.5-11.8l22.4-96 27.7-17.7m544.6 23.8l16.5 89.8c0.7 3.9-0.2 8-2.7 11.2l-10.5 13.8c-2.7 3.5-6.9 5.6-11.3 5.6h-223c-3.6 0-7.1-1.4-9.8-3.9l-15.1-14.3c-2.9-2.7-4.5-6.4-4.5-10.3v-93c0-4.3 1.9-8.4 5.3-11.1l13.2-10.7c2.5-2 5.7-3.2 8.9-3.2h196.6c2.7 0 5.4 0.8 7.7 2.3l22.4 14.4c3.3 2.1 5.6 5.5 6.3 9.4zM701.4 896H336.2c-7.9 0-14.2-6.4-14.2-14.2s6.4-14.2 14.2-14.2h168.4v-130c0-7.9 6.4-14.2 14.2-14.2s14.2 6.4 14.2 14.2v130h168.4c7.9 0 14.2 6.4 14.2 14.2s-6.3 14.2-14.2 14.2z"/></symbol>
<symbol id="icon-dianwang" viewBox="0 0 1024 1024"><path fill="currentColor" d="M420.7 154.9h182.5l17.9 58.9h59.5l-29-95.3c-3.7-12.2-14.9-20.5-27.7-20.5H400c-12.7 0-23.9 8.3-27.7 20.5l-29 95.3h59.5l17.9-58.9zM295.5 399c0 0.1 0.1 0.2 0.1 0.3 0-0.2 0-0.3-0.1-0.3zM358.9 357.9l26.5-87.2H326l-21 69 24.7 18.2zM296.6 400.8l0.1 0.1c-0.1 0-0.1 0-0.1-0.1zM294.6 396.9c0 0.1 0.1 0.2 0.1 0.3 0-0.1 0-0.2-0.1-0.3zM293.3 392.7c0 0.1 0.1 0.3 0.1 0.4 0-0.1 0-0.2-0.1-0.4zM292.9 390.8v0.2c0.1-0.1 0.1-0.1 0-0.2zM293.9 395c0 0.1 0.1 0.2 0.1 0.3 0-0.1 0-0.2-0.1-0.3zM292.7 388.4v0z"/><path fill="currentColor" d="M302.7 408.7l-15.3-11.3-149.8 491.9c-4.6 15 3.9 30.9 18.9 35.5 15 4.6 30.9-3.9 35.5-18.9l31-101.7-10.6 4.8c-14.3 6.5-31.2 0.2-37.7-14.1-6.5-14.3-0.2-31.2 14.1-37.7l56.2-25.6 48.3-158.5-29.4-13.4c-14.3-6.5-20.6-23.4-14.1-37.7 6.5-14.3 23.4-20.6 37.7-14.1l22.6 10.3 31.5-103.5h-20.5c-3.6 0-7-0.7-10.1-1.8-2.9-0.9-5.7-2.3-8.3-4.2z"/><path fill="currentColor" d="M303.5 408.7l0.1 0.1s-0.1 0-0.1-0.1zM300.5 406l-0.2-0.2 0.2 0.2zM307.1 411.1s0 0.1 0 0c0 0.1 0 0 0 0zM297.7 402.6l0.2 0.2c-0.1 0-0.1-0.1-0.2-0.2zM729.7 395.8c0-0.1 0.1-0.2 0.1-0.3 0 0.1 0 0.2-0.1 0.3zM730.4 393.5c0.1-0.1 0.1-0.1 0 0 0.1-0.1 0.1-0.1 0 0zM728.9 398c0-0.1 0.1-0.2 0.1-0.3-0.1 0.1-0.1 0.2-0.1 0.3zM717 411.1zM731.2 389v-0.4 0.4zM725.4 403.8l0.1-0.1s-0.1 0-0.1 0.1zM726.7 401.9c0-0.1 0.1-0.1 0.1-0.2 0 0.1 0 0.1-0.1 0.2zM730.9 391.4c0-0.1 0-0.2 0.1-0.4-0.1 0.1-0.1 0.3-0.1 0.4zM697.9 270.7h-59.4l26.5 87.2h29.9L719 340z"/><path fill="currentColor" d="M710.6 413.7c-2.5 0.7-5 1.1-7.7 1.1h-20.5l31.5 103.5 22.7-10.3c14.3-6.5 31.2-0.2 37.7 14.1 0.3 0.8 0.6 1.5 0.9 2.3l-38.6-126.6-14.8 11c-3.4 2.5-7.2 4.1-11.2 4.9zM722.5 407c-0.1 0-0.1 0 0 0-0.1 0-0.1 0 0 0zM886.3 889.3L775.9 526.9c3.3 13.1-3 27.1-15.8 32.9l-29.6 13.5 48.2 158.3 56.4 25.7c14.3 6.5 20.6 23.4 14.1 37.7-6.5 14.3-23.4 20.6-37.7 14.1l-10.8-4.9 31 101.7c4.6 15 20.5 23.5 35.5 18.9s23.7-20.5 19.1-35.5z"/><path fill="currentColor" d="M682 402.8c-9.3-12.6-6.7-30.4 6-39.8l6.9-5.1H329.7l6.9 5.1c12.6 9.3 15.3 27.2 6 39.8-7.4 10.1-20.3 13.8-31.5 10.2 3.1 1.2 6.5 1.8 10.1 1.8H703c2.7 0 5.3-0.4 7.7-1.1-10.6 2.2-21.9-1.7-28.7-10.9zM835.2 757.3L580.7 641.5 512 672.7l299.6 136.4c14.3 6.5 31.2 0.2 37.7-14.1 6.6-14.4 0.2-31.2-14.1-37.7zM287.5 508c-14.3-6.5-31.2-0.2-37.7 14.1-6.5 14.3-0.2 31.2 14.1 37.7l179.4 81.7 68.7-31.3L287.5 508zM927.4 242.3c0-15.7-12.7-28.4-28.4-28.4H125.1c-15.7 0-28.4 12.7-28.4 28.4 0 10.8 6 20.1 14.8 25l-2.2-1.6c-12.6-9.3-15.3-27.2-6-39.8 9.3-12.6 27.2-15.3 39.8-6l68.7 50.8h601l68.7-50.8c12.6-9.3 30.4-6.7 39.8 6 8.7 11.8 7 28.2-3.6 37.9 5.9-5.3 9.7-13 9.7-21.5z"/><path fill="currentColor" d="M103 225.8c9.3-12.6 27.2-15.3 39.8-5.9L336.3 363c12.6 9.3 15.3 27.2 6 39.8s-27.2 15.3-39.8 5.9L109 265.6c-12.7-9.3-15.3-27.1-6-39.8zM921 225.8c-9.3-12.6-27.2-15.3-39.8-5.9L687.7 363c-12.6 9.3-15.3 27.2-6 39.8 9.3 12.6 27.2 15.3 39.8 5.9L915 265.6c12.7-9.3 15.3-27.1 6-39.8zM774 522.1c-6.5-14.3-23.4-20.6-37.7-14.1L188.6 757.3c-14.3 6.5-20.6 23.4-14.1 37.7 6.5 14.3 23.4 20.6 37.7 14.1L760 559.8c14.2-6.5 20.5-23.4 14-37.7z"/></symbol>
<symbol id="icon-fuzai" viewBox="0 0 1025 1024"><path fill="currentColor" d="M512.3 56.9c-204.2 0-369.8 162-369.8 361.8 0 125.5 65.3 236.1 164.6 301 0.5 0.3 2.6 9 6.1 26.1l3 14.3c6 29.4 32.4 50.6 63.1 50.6h265.6c29.8-0.4 55.5-20.9 61.9-49.5 2.7-12.1 4.8-21.8 6.5-29.3l2.4-10.9C816 656.3 882.2 545.1 882.2 418.7c-0.1-199.8-165.6-361.8-369.9-361.8zM454 197.6h-0.3c-0.3 0-0.9 0-1.7 0.1-1.6 0.1-4.1 0.4-7.3 0.9-6.4 1.1-15.8 3.3-26.9 7.7-22.1 8.8-51.5 26.8-79.1 63.4-27.6 36.7-39 73.4-43.6 100.8-2.3 13.7-2.8 25.1-2.8 32.9 0 3.9 0.1 6.9 0.3 8.9 0.1 1 0.1 1.7 0.2 2.2v0.6c1 7.8-4.6 14.9-12.4 15.8-7.8 1-14.9-4.6-15.9-12.3v-0.2-0.2c0-0.2-0.1-0.5-0.1-0.9-0.1-0.7-0.2-1.7-0.2-3-0.2-2.6-0.3-6.2-0.3-10.8 0-9.2 0.7-22.1 3.2-37.6 5.2-31 18-72.1 48.9-113.2 30.9-41.2 64.7-62.2 91.2-72.8 13.2-5.3 24.6-8 32.7-9.3 4.1-0.7 7.4-1 9.8-1.2 1.2-0.1 2.1-0.1 2.8-0.2h1.3c7.9 0 14.2 6.4 14.2 14.2 0.1 7.8-6.2 14.2-14 14.2zM410.6 971.6c0-7.9 6.4-14.2 14.2-14.2H600c7.9 0 14.2 6.4 14.2 14.2s-6.4 14.2-14.2 14.2H424.8c-7.9 0-14.2-6.3-14.2-14.2zM361.9 874.3c0-7.9 6.4-14.2 14.2-14.2h272.5c7.9 0 14.2 6.4 14.2 14.2 0 7.9-6.4 14.2-14.2 14.2H376.1c-7.8 0-14.2-6.4-14.2-14.2z"/></symbol>
<symbol id="icon-inverter" viewBox="0 0 1024 1024"><path fill="currentColor" d="M857.90062617 935.57292247H166.09937383c-42.8492168 0-77.6722963-34.8230795-77.6722963-77.6722963V166.09937383c0-42.8492168 34.8230795-77.6722963 77.6722963-77.6722963h691.80125234c42.8492168 0 77.6722963 34.8230795 77.6722963 77.6722963v691.80125234c0 42.8492168-34.8230795 77.6722963-77.6722963 77.6722963zM166.09937383 140.20860839c-14.23992098 0-25.89076543 11.65084445-25.89076544 25.89076544v691.80125234c0 14.23992098 11.65084445 25.89076543 25.89076544 25.89076544h691.80125234c14.23992098 0 25.89076543-11.65084445 25.89076544-25.89076544V166.09937383c0-14.23992098-11.65084445-25.89076543-25.89076544-25.89076544H166.09937383z"/><path fill="currentColor" d="M129.46394075 920.42682469c-6.60214518 0-13.20429037-2.58907653-18.25298964-7.6377758-10.09739852-10.09739852-10.09739852-26.53803457 0-36.63543308l765.07211852-765.07211853c10.09739852-10.09739852 26.53803457-10.09739852 36.63543309 0 10.09739852 10.09739852 10.09739852 26.53803457 0 36.63543309l-765.07211853 765.07211852c-5.04869925 5.04869925-11.78029827 7.63777581-18.38244344 7.6377758zM777.12143803 670.45148445H578.2803595c-14.23992098 0-25.89076543-11.65084445-25.89076542-25.89076543s11.65084445-25.89076543 25.89076542-25.89076544h198.84107853c14.23992098 0 25.89076543 11.65084445 25.89076544 25.89076544s-11.65084445 25.89076543-25.89076544 25.89076543zM639.90038124 800.29367309h-61.62002174c-14.23992098 0-25.89076543-11.65084445-25.89076542-25.89076544s11.65084445-25.89076543 25.89076542-25.89076543h61.62002174c14.23992098 0 25.89076543 11.65084445 25.89076543 25.89076543 0 14.36937482-11.65084445 25.89076543-25.89076543 25.89076544zM777.12143803 800.29367309h-66.28035951c-14.23992098 0-25.89076543-11.65084445-25.89076543-25.89076544s11.65084445-25.89076543 25.89076543-25.89076543h66.28035951c14.23992098 0 25.89076543 11.65084445 25.89076544 25.89076543 0 14.36937482-11.65084445 25.89076543-25.89076544 25.89076544zM445.7196405 366.49389827c-31.97509531 0-62.0083832-12.42756741-84.53334914-35.08198716-26.40858075-26.40858075-69.51670518-26.40858075-95.92528593 0-10.09739852 10.09739852-26.53803457 10.09739852-36.63543308 0-10.09739852-10.09739852-10.09739852-26.53803457 0-36.63543308 46.60337778-46.60337778 122.59277431-46.60337778 169.1961521 0 12.81592889 12.81592889 29.90383408 19.93588939 48.02736986 19.93588938s35.21144098-6.99050667 48.02736988-19.80643556c10.09739852-10.09739852 26.53803457-10.09739852 36.63543309 0 10.09739852 10.09739852 10.09739852 26.53803457 0 36.63543309-22.78387358 22.52496592-52.81716148 34.95253333-84.79225678 34.95253333z"/></symbol>
<symbol id="icon-dianchi3" viewBox="0 0 1025 1024"><path fill="currentColor" d="M631.9 698.3h-238c-11.8 0-21.3 9.6-21.3 21.3 0 11.8 9.6 21.3 21.3 21.3h238c11.8 0 21.3-9.6 21.3-21.3 0-11.7-9.5-21.3-21.3-21.3zM631.9 783.6h-238c-11.8 0-21.3 9.6-21.3 21.3 0 11.8 9.6 21.3 21.3 21.3h238c11.8 0 21.3-9.6 21.3-21.3 0-11.7-9.5-21.3-21.3-21.3zM631.9 613h-238c-11.8 0-21.3 9.6-21.3 21.3 0 11.8 9.6 21.3 21.3 21.3h238c11.8 0 21.3-9.6 21.3-21.3 0-11.8-9.5-21.3-21.3-21.3zM631.9 527.7h-238c-11.8 0-21.3 9.6-21.3 21.3 0 11.8 9.6 21.3 21.3 21.3h238c11.8 0 21.3-9.6 21.3-21.3 0-11.8-9.5-21.3-21.3-21.3z"/><path fill="currentColor" d="M719.9 217h-86v-67c0-22.1-17.9-40-40-40h-162c-22.1 0-40 17.9-40 40v67h-86c-22.1 0-40 17.9-40 40v618c0 22.1 17.9 40 40 40h414c22.1 0 40-17.9 40-40V257c0-22.1-17.9-40-40-40z m-285.3-64.3h156.7v61.7H434.6v-61.7z m282.6 719.6H308.6V259.7h408.7v612.6z"/></symbol>
`;

class HoymilesFlowCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  setConfig(config) {
    if (!config || (!config.entity && !config.power_flows)) {
      throw new Error('Define entity (cloud) o power_flows (local DTU)');
    }
    this._config = { title: '', threshold: 20, label_font_size: DEFAULT_LABEL_FONT_SIZE, ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._update();
  }

  getCardSize() { return 5; }

  static getStubConfig() {
    return { entity: 'sensor.mykely_energy_flows', title: 'Flujos de energía' };
  }

  _render() {
    const segs = Object.keys(NODES).map((n) =>
      `<path id="seg-${n}" class="seg" d="${routePath(n)}"/>`).join('');
    const dots = Object.keys(NODES).map((n) => `
      <circle class="dot" id="dot-${n}" r="5" fill="${NODES[n].color}">
        <animateMotion dur="1.4s" repeatCount="indefinite" calcMode="linear"
          keyTimes="0;1" keyPoints="0;1">
          <mpath href="#seg-${n}"/>
        </animateMotion>
      </circle>`).join('');
    const nodes = Object.entries(NODES).map(([id, n]) => `
      <g>
        <circle cx="${n.x}" cy="${n.y}" r="${R}" fill="#fff" stroke="${n.color}" stroke-width="2.5"/>
        <svg x="${n.x - 17}" y="${n.y - 17}" width="34" height="34"
             viewBox="0 0 1024 1024" style="color:${n.color}">
          <use href="#icon-${n.icon}" width="1024" height="1024"/>
        </svg>
        <text class="node-label" x="${n.x}" y="${n.y + R + 20}" fill="${n.color}" id="val-${id}">0 W</text>
      </g>`).join('');

    this.shadowRoot.innerHTML = `
      <style>
        ha-card {
          background: var(--card-background-color, #fff);
          border-radius: var(--ha-card-border-radius, 12px);
          box-shadow: var(--ha-card-box-shadow, 0 2px 4px rgba(0,0,0,0.1));
          overflow: hidden;
        }
        .header { padding: 12px 16px 0; font-size: 14px; font-weight: 500;
          color: var(--primary-text-color, #212121); }
        .content { padding: 8px 16px 16px; display: flex; justify-content: center; }
        svg.diagram { width: 100%; max-width: 640px; height: auto; }
        .seg { fill: none; stroke: ${IDLE_COLOR}; stroke-width: 2;
          transition: stroke .4s; }
        .dot { display: none; }
        .dot.active { display: block; }
        .node-label { font-family: var(--paper-font-body1_-_font-family, 'Roboto', sans-serif);
          font-size: ${this._config.label_font_size}px; font-weight: 700; text-anchor: middle; }
      </style>
      <ha-card>
        ${this._config.title ? `<div class="header">${this._config.title}</div>` : ''}
        <div class="content">
          <svg class="diagram" viewBox="0 0 640 380" xmlns="http://www.w3.org/2000/svg">
            <defs>${ICON_SYMBOLS}</defs>
            ${segs}
            <rect x="${BOX_X}" y="${BOX_Y}" width="${BOX_W}" height="${BOX_H}" rx="6"
                  fill="#eef1f6" stroke="#c8d0dc" stroke-width="1.5"/>
            <svg x="${320 - 11}" y="${190 - 11}" width="22" height="22" viewBox="0 0 1024 1024"
                 style="color:#5a6472"><use href="#icon-inverter" width="1024" height="1024"/></svg>
            ${dots}
            ${nodes}
          </svg>
        </div>
      </ha-card>`;
  }

  _applyEdges(active) {
    const outN = new Set(), inN = new Set();
    active.forEach((e) => {
      const [f, t] = e.split('-');
      outN.add(f);
      inN.add(t);
    });
    Object.keys(NODES).forEach((n) => {
      const on = outN.has(n) || inN.has(n);
      const seg = this.shadowRoot.getElementById(`seg-${n}`);
      const dot = this.shadowRoot.getElementById(`dot-${n}`);
      if (seg) seg.style.stroke = on ? NODES[n].color : IDLE_COLOR;
      if (dot) {
        dot.classList.toggle('active', on);
        if (on) {
          const am = dot.querySelector('animateMotion');
          // la ruta se dibuja nodo→centro: 'in' invierte el recorrido
          if (am) am.setAttribute('keyPoints', inN.has(n) && !outN.has(n) ? '1;0' : '0;1');
        }
      }
    });
  }

  _setNode(id, txt) {
    const el = this.shadowRoot.getElementById(id);
    if (el) el.textContent = txt;
  }

  /** Banda muerta: por debajo del umbral el valor residual se muestra como 0. */
  _disp(v) {
    const thr = Number(this._config.threshold) || 0;
    return Math.abs(v) < thr ? 0 : v;
  }

  _num(s, id) {
    const st = s[id];
    if (!st) return 0;
    const v = parseFloat(st.state);
    return Number.isFinite(v) ? v : 0;
  }

  _has(s, id) {
    const st = s[id];
    if (!st || !id) return false;
    return Number.isFinite(parseFloat(st.state));
  }

  _update() {
    if (!this._hass || !this._config) return;
    if (this._config.power_flows) return this._updateLocal();
    return this._updateCloud();
  }

  _updateLocal() {
    const s = this._hass.states;
    const pf = this._config.power_flows;
    const thr = Number(this._config.threshold) || 0;
    const c = {
      pv_load: this._num(s, pf.pv_to_load),
      pv_batt: this._num(s, pf.pv_to_battery),
      pv_grid: this._num(s, pf.pv_to_grid),
      batt_load: this._num(s, pf.battery_to_load),
      grid_load: this._num(s, pf.grid_to_load),
      batt_grid: this._num(s, pf.battery_to_grid),
    };
    if (!this._has(s, pf.pv_to_battery) && this._config.pv_power) {
      const pvTotal = this._num(s, this._config.pv_power);
      c.pv_batt = Math.max(0, pvTotal - c.pv_load - c.pv_grid);
    }
    // Artefactos de signo de la DTU: sólo battery_to_grid puede ser negativo.
    ['pv_load', 'pv_batt', 'pv_grid', 'batt_load', 'grid_load'].forEach((k) => {
      if (c[k] < 0) c[k] = 0;
    });
    // Medición real de red (config `grid_power`): hace de autoridad para
    // etiquetas y flechas de red. Por debajo del umbral el flujo de red se
    // ignora por completo (residuales falsos).
    let gridMeasured = null;
    if (this._config.grid_power && this._has(s, this._config.grid_power)) {
      gridMeasured = this._num(s, this._config.grid_power);
      // Offset/ruido del medidor en flujo casi nulo: banda muerta propia
      const gdb = Number(this._config.grid_deadband) || 100;
      if (Math.abs(gridMeasured) < gdb) {
        c.grid_load = 0;
        c.pv_grid = 0;
        c.batt_grid = 0;
        gridMeasured = 0;
      }
    }
    const active = new Set();
    const dir = (from, to, v) => {
      if (v > thr) active.add(`${from}-${to}`);
      else if (v < -thr) active.add(`${to}-${from}`);
    };
    dir('pv', 'load', c.pv_load);
    dir('pv', 'batt', c.pv_batt);
    dir('pv', 'grid', c.pv_grid);
    dir('batt', 'load', c.batt_load);
    dir('grid', 'load', c.grid_load);
    dir('batt', 'grid', c.batt_grid);
    this._applyEdges(active);

    const pv = c.pv_load + c.pv_batt + c.pv_grid;
    const load = c.pv_load + c.batt_load + c.grid_load;
    const batt = c.batt_load + c.batt_grid - c.pv_batt;
    const grid = gridMeasured != null
      ? gridMeasured
      : c.grid_load - c.pv_grid - c.batt_grid;
    let battTxt = fmtPower(this._disp(batt));
    if (this._config.soc) {
      const soc = this._num(s, this._config.soc);
      if (soc) battTxt += ` (${Math.round(soc)}%)`;
    }
    this._setNode('val-pv', fmtPower(this._disp(pv)));
    this._setNode('val-grid', fmtPower(this._disp(grid)));
    this._setNode('val-load', fmtPower(this._disp(load)));
    this._setNode('val-batt', battTxt);
  }

  _updateCloud() {
    const st = this._hass.states[this._config.entity];
    if (!st || !st.attributes) return;
    const at = st.attributes;
    const active = new Set();
    (at.flows || []).forEach((f) => {
      const from = NODE_BY_API_ID[f.out];
      const to = NODE_BY_API_ID[f.in];
      if (from && to) active.add(`${from}-${to}`);
    });
    this._applyEdges(active);
    const soc = at.bms_soc != null ? at.bms_soc : null;
    const cap = at.bms_capacitor != null && at.bms_capacitor !== ''
      ? Number(at.bms_capacitor) : null;
    let batt = fmtPower(at.bms_power);
    const extra = [];
    if (soc != null) extra.push(`${Math.round(soc)}%`);
    if (cap) extra.push(`${cap} kWh`);
    if (extra.length) batt += ` (${extra.join(', ')})`;
    this._setNode('val-pv', fmtPower(this._disp(at.pv_power)));
    this._setNode('val-grid', fmtPower(this._disp(at.grid_power)));
    this._setNode('val-load', fmtPower(this._disp(at.load_power)));
    this._setNode('val-batt', batt);
  }
}

customElements.define('hoymiles-flow-card', HoymilesFlowCard);
console.log('HOYMILES FLOW CARD v5 cargada (iconos web)');
