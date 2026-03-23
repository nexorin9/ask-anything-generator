/**
 * 条件提取器单元测试
 */

import { extractConditions, inferComprehensiveCondition } from '../src/analyzer/extract-conditions.js';

// 运行测试
function runTests() {
  let passed = 0;
  let failed = 0;

  console.log('运行条件提取器单元测试...\n');

  // 测试 1: 抗生素推断细菌感染
  {
    const orders = [{ drug: '青霉素' }, { drug: '阿莫西林' }];
    const conditions = extractConditions(orders);
    if (conditions.includes('细菌感染')) {
      console.log('✓ 抗生素推断细菌感染: 通过');
      passed++;
    } else {
      console.log('✗ 抗生素推断细菌感染: 失败');
      console.log(`  实际: ${JSON.stringify(conditions)}`);
      failed++;
    }
  }

  // 测试 2: 降压药推断高血压
  {
    const orders = [{ drug: '硝苯地平' }, { drug: '氨氯地平' }];
    const conditions = extractConditions(orders);
    if (conditions.includes('高血压')) {
      console.log('✓ 降压药推断高血压: 通过');
      passed++;
    } else {
      console.log('✗ 降压药推断高血压: 失败');
      console.log(`  实际: ${JSON.stringify(conditions)}`);
      failed++;
    }
  }

  // 测试 3: 多种药品去重
  {
    const orders = [{ drug: '青霉素' }, { drug: '青霉素' }, { drug: '阿莫西林' }];
    const conditions = extractConditions(orders);
    // 青霉素和阿莫西林都推断为细菌感染，应去重
    if (conditions.length === 1 && conditions.includes('细菌感染')) {
      console.log('✓ 多条相同药品条件去重: 通过');
      passed++;
    } else {
      console.log('✗ 多条相同药品条件去重: 失败');
      console.log(`  实际: ${JSON.stringify(conditions)}`);
      failed++;
    }
  }

  // 测试 4: 通用名提取
  {
    const orders = [{ drug: '阿莫西林胶囊' }];
    const conditions = extractConditions(orders);
    if (conditions.includes('细菌感染')) {
      console.log('✓ 通用名提取（阿莫西林胶囊→阿莫西林）: 通过');
      passed++;
    } else {
      console.log('✗ 通用名提取: 失败');
      console.log(`  实际: ${JSON.stringify(conditions)}`);
      failed++;
    }
  }

  // 测试 5: 降糖药推断糖尿病
  {
    const orders = [{ drug: '二甲双胍' }, { drug: '胰岛素' }];
    const conditions = extractConditions(orders);
    if (conditions.includes('糖尿病')) {
      console.log('✓ 降糖药推断糖尿病: 通过');
      passed++;
    } else {
      console.log('✗ 降糖药推断糖尿病: 失败');
      console.log(`  实际: ${JSON.stringify(conditions)}`);
      failed++;
    }
  }

  // 测试 6: 消化系统药物推断胃溃疡
  {
    const orders = [{ drug: '奥美拉唑' }];
    const conditions = extractConditions(orders);
    if (conditions.includes('胃溃疡/胃炎')) {
      console.log('✓ 消化系统药物推断胃溃疡: 通过');
      passed++;
    } else {
      console.log('✗ 消化系统药物推断胃溃疡: 失败');
      console.log(`  实际: ${JSON.stringify(conditions)}`);
      failed++;
    }
  }

  // 测试 7: 推断综合诊断
  {
    const orders = [{ drug: '青霉素' }, { drug: '硝苯地平' }];
    const condition = inferComprehensiveCondition(orders);
    if (condition === '多重诊断: 细菌感染, 高血压') {
      console.log('✓ 推断综合诊断（多重诊断）: 通过');
      passed++;
    } else {
      console.log('✗ 推断综合诊断: 失败');
      console.log(`  实际: ${JSON.stringify(condition)}`);
      failed++;
    }
  }

  // 测试 8: 无药品时返回未明确诊断
  {
    const orders = [];
    const condition = inferComprehensiveCondition(orders);
    if (condition === '未明确诊断') {
      console.log('✓ 空医嘱推断: 通过');
      passed++;
    } else {
      console.log('✗ 空医嘱推断: 失败');
      console.log(`  实际: ${JSON.stringify(condition)}`);
      failed++;
    }
  }

  // 测试 9: 单一诊断
  {
    const orders = [{ drug: '二甲双胍' }];
    const condition = inferComprehensiveCondition(orders);
    if (condition === '糖尿病') {
      console.log('✓ 单一诊断推断: 通过');
      passed++;
    } else {
      console.log('✗ 单一诊断推断: 失败');
      console.log(`  实际: ${JSON.stringify(condition)}`);
      failed++;
    }
  }

  // 测试 10: 解热镇痛药推断发热/疼痛
  {
    const orders = [{ drug: '对乙酰氨基酚' }];
    const conditions = extractConditions(orders);
    if (conditions.includes('发热/疼痛')) {
      console.log('✓ 解热镇痛药推断发热/疼痛: 通过');
      passed++;
    } else {
      console.log('✗ 解热镇痛药推断发热/疼痛: 失败');
      console.log(`  实际: ${JSON.stringify(conditions)}`);
      failed++;
    }
  }

  console.log(`\n测试结果: ${passed} 通过, ${failed} 失败`);
  return failed === 0;
}

// 运行测试
const success = runTests();
process.exit(success ? 0 : 1);
