/**
 * 医嘱解析模块 - 基础解析器
 * 提取药品、剂量、用法等关键信息
 */

/**
 * 解析医嘱文本
 * @param {string} ordersText - 医嘱文本
 * @returns {Array} 解析后的医嘱列表
 */
export function parseOrders(ordersText) {
  const orders = [];
  const lines = ordersText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter(line => line.trim());

  for (const line of lines) {
    const parsed = parseSingleOrder(line);
    if (parsed) {
      orders.push(parsed);
    }
  }

  return orders;
}

/**
 * 解析单条医嘱
 * @param {string} line - 单行医嘱
 * @returns {Object|null} 解析结果
 */
function parseSingleOrder(line) {
  // 尝试匹配常见医嘱格式
  // 格式: 药品名 + 剂量 + 单位 + 用法 + 频率 + 途径
  // 例如: 青霉素 80万单位 im bid

  // 移除常见的行号前缀
  const cleanedLine = line.replace(/^\d+[\.)\s]/, '').trim();

  // 匹配模式
  const patterns = [
    // 模式1: 药品名 + 数字 + 单位 + 用法 + 频率/途径
    // 支持格式: 药品 剂量单位 方法(频率/途径) 或 药品 剂量单位 频率 途径
    /^(?<drug>[\u4e00-\u9fa5a-zA-Z\w]+)\s+(?<dose>\d+\.?\d*)\s*(?<unit>[^\s]+)\s+(?<method>[^\s]+)\s*(?<frequency>[^\s]+)?\s*(?<route>[^\s]+)?/,

    // 模式2: 药品名 + 剂量 + 用法（无单位）
    /^(?<drug>[\u4e00-\u9fa5a-zA-Z\w]+)\s+(?<dose>\d+)\s*(?<unit>片|丸剂|支|瓶|袋)?\s*(?<method>[^\s]+)/,

    // 模式3: 仅药品名 + 用法
    /^(?<drug>[\u4e00-\u9fa5a-zA-Z\w]+)\s+(?<method>[^\s]+)/,
  ];

  for (const pattern of patterns) {
    const match = cleanedLine.match(pattern);
    if (match) {
      const result = {
        raw: cleanedLine,
        drug: match.groups?.drug || '',
        dose: match.groups?.dose || '',
        unit: match.groups?.unit || '',
        method: match.groups?.method || '',
        frequency: match.groups?.frequency || '',
        route: match.groups?.route || '',
      };

      // 标准化用语
      standardizeResult(result);

      return result;
    }
  }

  // 如果没有匹配任何模式，返回原始信息
  return {
    raw: cleanedLine,
    drug: cleanedLine,
    dose: '',
    unit: '',
    method: '',
    frequency: '',
    route: '',
  };
}

/**
 * 标准化解析结果
 */
function standardizeResult(result) {
  // method 标准化（给药方法）- 按长度排序，优先匹配长的
  const methodMap = [
    { key: 'ivgtt', value: '静脉滴注' },
    { key: 'iv drip', value: '静脉滴注' },
    { key: 'iv', value: '静脉注射' },
    { key: 'im injection', value: '肌肉注射' },
    { key: 'im', value: '肌肉注射' },
    { key: 'sc', value: '皮下注射' },
    { key: 'subcut', value: '皮下注射' },
    { key: 'p.o', value: '口服' },
    { key: 'po', value: '口服' },
    { key: 'inh', value: '吸入' },
    { key: 'spray', value: '喷雾' },
  ];

  for (const { key, value } of methodMap) {
    if (result.method?.toLowerCase().includes(key)) {
      result.method = value;
      break;
    }
  }

  // 频率标准化
  const freqMap = {
    'qd': '每日一次',
    'qm': '每日早晨一次',
    'qn': '每晚一次',
    'bid': '每日两次',
    'b.i.d': '每日两次',
    'tid': '每日三次',
    't.i.d': '每日三次',
    'qid': '每日四次',
    'q.i.d': '每日四次',
    'q4h': '每4小时一次',
    'q6h': '每6小时一次',
    'q8h': '每8小时一次',
    'prn': '必要时',
    'sos': '需要时',
  };

  for (const [key, value] of Object.entries(freqMap)) {
    if (result.frequency?.toLowerCase().includes(key)) {
      result.frequency = value;
      break;
    }
  }

  // route 标准化（给药途径）
  const routeMap = {
    'oral': '口服',
    'by mouth': '口服',
    'iv': '静脉注射',
    'intravenous': '静脉注射',
    'im': '肌肉注射',
    'intramuscular': '肌肉注射',
    'sc': '皮下注射',
    'subcutaneous': '皮下注射',
  };

  for (const [key, value] of Object.entries(routeMap)) {
    if (result.route?.toLowerCase().includes(key)) {
      result.route = value;
      break;
    }
  }
}

/**
 * 提取药品名称列表
 */
export function extractDrugNames(orders) {
  return orders
    .map(o => o.drug)
    .filter((v, i, a) => a.indexOf(v) === i); // 去重
}
