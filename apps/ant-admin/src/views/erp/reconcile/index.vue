<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue';

import { useAccess } from '@vben/access';
import { Page, useVbenModal } from '@vben/common-ui';

import { Button, Empty, Input, Spin } from 'ant-design-vue';

import { maskPhone } from '#/utils/phone';

import { AuthCode, reconcileOverviewApi } from './api';
import DetailModal from './detailModal.vue';

const keyword = ref('');
const loading = ref(false);
const list = ref<any[]>([]);

const load = async () => {
  loading.value = true;
  try {
    list.value = await reconcileOverviewApi({ keyword: keyword.value });
  } catch {
    list.value = [];
  } finally {
    loading.value = false;
  }
};

const reset = () => {
  keyword.value = '';
  load();
};

const [DetailModalComp, detailModalApi] = useVbenModal({
  connectedComponent: DetailModal,
});

const handleDetail = (row: any) => {
  detailModalApi.setData({ customer_id: row.id }).open();
};

const { hasAccessByCodes } = useAccess();
const canViewDetail = computed(() => hasAccessByCodes([AuthCode.Detail]));

const handleCardClick = (row: any) => {
  if (!canViewDetail.value) return;
  handleDetail(row);
};

onMounted(load);
</script>

<template>
  <Page class="h-full">
    <div class="mb-[12px] flex items-center gap-[10px]">
      <Input
        v-model:value="keyword"
        class="w-[260px]"
        allow-clear
        placeholder="客户名称 / 联系人 / 电话"
        @press-enter="load"
      />
      <Button type="primary" :loading="loading" @click="load">查询</Button>
      <Button @click="reset">重置</Button>
      <span class="ml-auto text-[13px] text-gray-500">
        共 {{ list.length }} 位客户，按当前欠款金额从高到低排序
      </span>
    </div>

    <Spin :spinning="loading">
      <div
        v-if="list.length > 0"
        class="grid grid-cols-1 gap-[14px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        <div
          v-for="item in list"
          :key="item.id"
          class="bg-card border-border rounded-[8px] border p-[16px] transition-colors"
          :class="canViewDetail ? 'hover:border-primary cursor-pointer' : ''"
          @click="handleCardClick(item)"
        >
          <div class="text-[16px] font-semibold leading-[22px]">
            {{ item.name }}
          </div>
          <div
            class="text-muted-foreground mt-[4px] text-[13px] leading-[20px]"
          >
            {{ item.contact || '—' }} · {{ maskPhone(item.phone) || '—' }}
          </div>

          <div class="mt-[14px] grid grid-cols-2 gap-[8px]">
            <div class="bg-muted rounded-[6px] px-[10px] py-[8px]">
              <div class="text-muted-foreground text-[12px]">累计发货(元)</div>
              <div class="mt-[4px] text-[17px] font-semibold">
                {{ item.outbound_amount }}
              </div>
            </div>
            <div class="bg-muted rounded-[6px] px-[10px] py-[8px]">
              <div class="text-muted-foreground text-[12px]">已回款(元)</div>
              <div class="mt-[4px] flex items-baseline gap-[4px]">
                <span class="text-[17px] font-semibold text-green-600">
                  {{ item.paid_amount }}
                </span>
                <span class="text-muted-foreground text-[12px]">
                  ({{ item.repay_rate }}%)
                </span>
              </div>
            </div>
            <div class="bg-muted rounded-[6px] px-[10px] py-[8px]">
              <div class="text-muted-foreground text-[12px]">当前欠款(元)</div>
              <div
                class="mt-[4px] text-[17px] font-semibold"
                :class="item.debt_amount > 0 ? 'text-red-600' : 'text-gray-500'"
              >
                {{ item.debt_amount }}
              </div>
            </div>
            <div class="bg-muted rounded-[6px] px-[10px] py-[8px]">
              <div class="text-muted-foreground text-[12px]">回款率</div>
              <div class="mt-[4px] text-[17px] font-semibold">
                {{ item.repay_rate }}%
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="bg-card border-border rounded-[8px] border py-[60px]">
        <Empty description="暂无客户对账数据" />
      </div>
    </Spin>

    <DetailModalComp />
  </Page>
</template>
