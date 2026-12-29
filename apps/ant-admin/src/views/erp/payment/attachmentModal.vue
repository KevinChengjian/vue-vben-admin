<script lang="ts" setup>
import type { AttachmentItem } from './api';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import {
  Descriptions,
  DescriptionsItem,
  Image,
  ImagePreviewGroup,
} from 'ant-design-vue';

import {
  attachmentExt,
  attachmentUrl,
  isImageAttachment,
  parseAttachments,
} from './api';

const info = ref<any>({});
const attachments = computed<AttachmentItem[]>(() =>
  parseAttachments(info.value.attachments),
);
const images = computed<AttachmentItem[]>(() =>
  attachments.value.filter((item) => isImageAttachment(item)),
);
const files = computed<AttachmentItem[]>(() =>
  attachments.value.filter((item) => !isImageAttachment(item)),
);

const [Modal, ModalApi] = useVbenModal({
  closeOnClickModal: false,
  footer: false,
  onOpenChange: (isOpen: boolean) => {
    if (!isOpen) return;
    const data = ModalApi.getData() || {};
    info.value = data;
    ModalApi.setData({});
  },
});
</script>

<template>
  <Modal
    :title="info.title || '回款凭证'"
    class="w-[760px]"
    content-class="pt-[16px] pb-[20px]"
  >
    <div class="px-[16px]">
      <Descriptions
        v-if="info.payment_no"
        :column="3"
        bordered
        class="mb-[16px]"
        size="small"
      >
        <DescriptionsItem label="回款编号">
          {{ info.payment_no }}
        </DescriptionsItem>
        <DescriptionsItem label="客户">
          {{ info.customer_name || '—' }}
        </DescriptionsItem>
        <DescriptionsItem label="回款金额(元)">
          <span class="font-semibold text-green-600">
            {{ Number(info.amount || 0) }}
          </span>
        </DescriptionsItem>
      </Descriptions>

      <template v-if="attachments.length > 0">
        <div v-if="images.length > 0" class="mb-[16px]">
          <div class="mb-[10px] text-[13px] font-medium text-[#262626]">
            图片凭证（{{ images.length }}）
          </div>
          <ImagePreviewGroup>
            <div class="flex flex-wrap gap-[12px]">
              <div
                v-for="(item, index) in images"
                :key="item.id || index"
                class="w-[120px]"
              >
                <Image
                  :src="attachmentUrl(item)"
                  :alt="item.name || '回款凭证'"
                  :width="120"
                  :height="90"
                  class="rounded-[4px] object-cover"
                />
                <div
                  class="mt-[4px] w-[120px] truncate text-center text-[11px] text-[#8c8c8c]"
                  :title="item.name"
                >
                  {{ item.name || '凭证图片' }}
                </div>
              </div>
            </div>
          </ImagePreviewGroup>
        </div>

        <div v-if="files.length > 0">
          <div class="mb-[10px] text-[13px] font-medium text-[#262626]">
            文件凭证（{{ files.length }}）
          </div>
          <div
            v-for="(item, index) in files"
            :key="item.id || index"
            class="mb-[8px] flex items-center justify-between rounded-[6px] border border-solid border-[#f0f0f0] bg-[#fafafa] px-[12px] py-[8px]"
          >
            <div class="flex min-w-0 items-center gap-[8px]">
              <span
                class="shrink-0 rounded-[3px] px-[6px] py-[2px] text-[10px] font-semibold uppercase text-white"
                :class="
                  attachmentExt(item) === 'PDF'
                    ? 'bg-[#ff4d4f]'
                    : 'bg-[#1677ff]'
                "
              >
                {{ attachmentExt(item) }}
              </span>
              <span class="truncate text-[13px] text-[#262626]">
                {{ item.name || '凭证文件' }}
              </span>
            </div>
            <a
              :href="attachmentUrl(item)"
              class="shrink-0 text-[13px] text-[#1677ff]"
              rel="noopener noreferrer"
              target="_blank"
            >
              预览 / 下载
            </a>
          </div>
        </div>
      </template>

      <div
        v-else
        class="flex flex-col items-center justify-center rounded-[6px] bg-[#fafafa] py-[32px] text-[13px] text-[#8c8c8c]"
      >
        该回款记录未上传凭证
      </div>
    </div>
  </Modal>
</template>
