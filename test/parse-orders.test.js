/**
 * 医嘱解析模块单元测试
 */

import { parseOrders, extractDrugNames } from '../src/analyzer/parse-orders.js';

// 运行测试
function runTests() {
  let passed = 0;
  let failed = 0;

  console.log('运行医嘱解析模块单元测试...\n');

  // 测试 1: 基本医嘱格式
  {
    const result = parseOrders('青霉素 80万单位 im bid');
    if (result.length === 1 &&
        result[0].drug === '青霉素' &&
        result[0].dose === '80' &&
        result[0].unit === '万单位' &&
        result[0].method === '肌肉注射' && // method 被标准化
        result[0].frequency === '每日两次') {
      console.log('✓ 基本医嘱格式: 通过');
      passed++;
    } else {
      console.log('✗ 基本医嘱格式: 失败');
      console.log(`  实际: ${JSON.stringify(result[0])}`);
      failed++;
    }
  }

  // 测试 2: 多种药品（多行）
  {
    const result = parseOrders('青霉素 80万单位 im bid\n对乙酰氨基酚 0.5g po tid');
    if (result.length === 2) {
      console.log('✓ 多种药品（多行）: 通过');
      passed++;
    } else {
      console.log('✗ 多种药品（多行）: 失败');
      failed++;
    }
  }

  // 测试 3: 带行号的医嘱
  {
    const result = parseOrders('1. 头孢曲松 2.0g ivgtt qd\n2. 氯化钠注射液 100ml ivgtt qd');
    if (result.length === 2 &&
        result[0].drug === '头孢曲松' &&
        result[1].drug === '氯化钠注射液') {
      console.log('✓ 带行号的医嘱: 通过');
      passed++;
    } else {
      console.log('✗ 带行号的医嘱: 失败');
      failed++;
    }
  }

  // 测试 4: 空行跳过
  {
    const result = parseOrders('青霉素 80万单位 im bid\n\n对乙酰氨基酚 0.5g po tid');
    if (result.length === 2) {
      console.log('✓ 空行跳过: 通过');
      passed++;
    } else {
      console.log('✗ 空行跳过: 失败');
      failed++;
    }
  }

  // 测试 5: 提取药品名称（去重）
  {
    const orders = parseOrders('青霉素 80万单位 im bid\n青霉素 80万单位 im tid\n对乙酰氨基酚 0.5g po');
    const drugs = extractDrugNames(orders);
    if (drugs.length === 2 && drugs.includes('青霉素') && drugs.includes('对乙酰氨基酚')) {
      console.log('✓ extractDrugNames 去重测试: 通过');
      passed++;
    } else {
      console.log('✗ extractDrugNames 去重测试: 失败');
      console.log(`  实际: ${JSON.stringify(drugs)}`);
      failed++;
    }
  }

  // 测试 6: method 标准化
  {
    const result = parseOrders('药物 1.0g ivgtt qd');
    if (result[0].method === '静脉滴注') {
      console.log('✓ method 标准化: 通过');
      passed++;
    } else {
      console.log('✗ method 标准化: 失败');
      console.log(`  实际: ${JSON.stringify(result[0].method)}`);
      failed++;
    }
  }

  // 测试 7: 频率标准化
  {
    const result = parseOrders('药物 1.0g po bid');
    if (result[0].frequency === '每日两次') {
      console.log('✓ 频率标准化: 通过');
      passed++;
    } else {
      console.log('✗ 频率标准化: 失败');
      console.log(`  实际: ${JSON.stringify(result[0].frequency)}`);
      failed++;
    }
  }

  console.log(`\n测试结果: ${passed} 通过, ${failed} 失败`);
  return failed === 0;
}

// 运行测试
const success = runTests();
process.exit(success ? 0 : 1);
