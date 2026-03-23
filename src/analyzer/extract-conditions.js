/**
 * 条件提取器
 * 从医嘱中反推可能的诊断/症状
 */

// 常见药品-条件映射表
const DRUG_CONDITION_MAP = {
  // 抗生素
  青霉素: '细菌感染',
  阿莫西林: '细菌感染',
  头孢: '细菌感染',
  头孢类: '细菌感染',
  左氧氟沙星: '细菌感染',
  庆大霉素: '细菌感染',
  红霉素: '细菌感染',
  阿奇霉素: '细菌感染',

  // 降压药
  硝苯地平: '高血压',
  氨氯地平: '高血压',
  替米沙坦: '高血压',
  缬沙坦: '高血压',
  卡托普利: '高血压',
  依那普利: '高血压',
  美托洛尔: '高血压',
  阿洛夫: '高血压',

  // 降糖药
  二甲双胍: '糖尿病',
  格列美脲: '糖尿病',
  胰岛素: '糖尿病',
  阿卡波糖: '糖尿病',

  // 解热镇痛药
  布洛芬: '发热/疼痛/炎症',
  对乙酰氨基酚: '发热/疼痛',
  双氯芬酸: '疼痛/炎症',

  // 呼吸系统
  沙丁胺醇: '哮喘/COPD',
  异丙托溴铵: '哮喘/COPD',
  孟鲁司特: '哮喘/过敏',
  氨溴索: '呼吸道疾病',
  乙酰半胱氨酸: '呼吸道疾病',

  // 心血管
  阿司匹林: '心血管疾病/抗血小板',
  氯吡格雷: '心血管疾病/抗血小板',
  阿托伐他汀: '高血脂',
  辛伐他汀: '高血脂',
  硝酸甘油: '心绞痛',

  // 消化系统
  奥美拉唑: '胃溃疡/胃炎',
  雷贝拉唑: '胃溃疡/胃炎',
  莫沙必利: '胃肠动力障碍',
  蒙脱石散: '腹泻',

  // 内分泌
  泼尼松: '免疫相关疾病',
  甲泼尼龙: '免疫相关疾病',
  左甲状腺素: '甲状腺功能减退',
};

/**
 * 从医嘱中提取条件
 * @param {Array} parsedOrders - 解析后的医嘱列表
 * @returns {string[]} 提取的条件列表
 */
export function extractConditions(parsedOrders) {
  const conditions = new Set();

  for (const order of parsedOrders) {
    // 使用药品名查找条件
    const drugCondition = findConditionByDrug(order.drug);
    if (drugCondition) {
      conditions.add(drugCondition);
    }

    // 解析药品通用名（去除商品名后缀）
    const genericName = extractGenericName(order.drug);
    if (genericName !== order.drug) {
      const genericCondition = findConditionByDrug(genericName);
      if (genericCondition) {
        conditions.add(genericCondition);
      }
    }
  }

  return Array.from(conditions);
}

/**
 * 根据药品名查找条件
 */
function findConditionByDrug(drugName) {
  for (const [drug, condition] of Object.entries(DRUG_CONDITION_MAP)) {
    if (drugName.includes(drug) || drug.includes(drugName)) {
      return condition;
    }
  }
  return null;
}

/**
 * 提取药品通用名
 */
function extractGenericName(drugName) {
  // 常见商品名后缀
  const suffixes = ['片', '胶囊', '颗粒', '口服', '注射', '缓释', '控释'];
  let name = drugName;

  for (const suffix of suffixes) {
    name = name.replace(suffix, '');
  }

  return name.trim() || drugName;
}

/**
 * 从多条医嘱推断综合诊断
 */
export function inferComprehensiveCondition(orders) {
  const conditions = extractConditions(orders);

  if (conditions.length === 0) {
    return '未明确诊断';
  }

  if (conditions.length === 1) {
    return conditions[0];
  }

  // 多条件组合
  return `多重诊断: ${conditions.join(', ')}`;
}
