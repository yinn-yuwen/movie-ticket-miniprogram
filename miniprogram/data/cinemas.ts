/** Mock 影院数据（北京坐标附近，便于模拟器测试） */
export const CINEMAS: Cinema[] = [
  {
    id: 'c1',
    name: '万达影城 CBD店',
    address: '北京市朝阳区建国路93号万达广场',
    latitude: 39.908823,
    longitude: 116.477429,
    phone: '010-12345601',
  },
  {
    id: 'c2',
    name: '博纳国际影城 悠唐店',
    address: '北京市朝阳区三丰北里3号悠唐广场',
    latitude: 39.921489,
    longitude: 116.443352,
    phone: '010-12345602',
  },
  {
    id: 'c3',
    name: 'UME国际影城 华星店',
    address: '北京市朝阳区建国路93号',
    latitude: 39.912156,
    longitude: 116.468721,
    phone: '010-12345603',
  },
  {
    id: 'c4',
    name: '金逸影城 西单店',
    address: '北京市西城区西单北大街131号',
    latitude: 39.913818,
    longitude: 116.374767,
    phone: '010-12345604',
  },
  {
    id: 'c5',
    name: '保利国际影城 天安门店',
    address: '北京市东城区东长安街1号',
    latitude: 39.904989,
    longitude: 116.397477,
    phone: '010-12345605',
  },
  {
    id: 'c6',
    name: '首都电影院 西单店',
    address: '北京市西城区西单北大街109号',
    latitude: 39.912934,
    longitude: 116.373682,
    phone: '010-12345606',
  },
  {
    id: 'c7',
    name: 'CGV影城 颐堤港店',
    address: '北京市朝阳区酒仙桥路18号颐堤港',
    latitude: 39.969421,
    longitude: 116.491234,
    phone: '010-12345607',
  },
  {
    id: 'c8',
    name: '橙天嘉禾影城 三里屯店',
    address: '北京市朝阳区三里屯路19号',
    latitude: 39.936321,
    longitude: 116.454521,
    phone: '010-12345608',
  },
  {
    id: 'c9',
    name: '星美国际影城 永旺店',
    address: '北京市丰台区丰葆路88号',
    latitude: 39.823412,
    longitude: 116.312876,
    phone: '010-12345609',
  },
  {
    id: 'c10',
    name: '大地影院 中关村店',
    address: '北京市海淀区中关村大街15号',
    latitude: 39.983421,
    longitude: 116.315678,
    phone: '010-12345610',
  },
]

/** 定位失败时的默认中心（天安门广场） */
export const DEFAULT_MAP_CENTER = {
  latitude: 39.908823,
  longitude: 116.397477,
}
