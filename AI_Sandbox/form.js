/*
 * Show only GPU partitions (GPU_PARTITIONS in config.env) and set the default
 */

document.addEventListener('DOMContentLoaded', function() {
  var partitionField = document.querySelector('[name="batch_connect_session_context[auto_queues]"]');
  var gpuPartitionsField = document.querySelector('[name="batch_connect_session_context[gpu_partitions]"]');
  var defaultPartitionField = document.querySelector('[name="batch_connect_session_context[default_partition]"]');

  if (!partitionField || !gpuPartitionsField) return;

  var gpuList = (gpuPartitionsField.value || '')
    .split(',')
    .map(function(p) { return p.trim(); })
    .filter(function(p) { return p.length > 0; });

  if (!gpuList.length) return; // No GPU_PARTITIONS defined; show all partitions.

  // Entries may be exact names or globs like "*-gcondo"
  var patterns = gpuList.map(function(p) {
    var esc = p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
    return new RegExp('^' + esc + '$');
  });

  // Remove non-GPU partitions from options
  Array.from(partitionField.options).forEach(function(opt) {
    var keep = patterns.some(function(re) { return re.test(opt.value); });
    if (!keep) opt.remove();
  });

  var opts = Array.from(partitionField.options);
  if (!opts.length) return;

  // Pick the preferred default if it's still there, else the first GPU partition
  var preferred = (defaultPartitionField && defaultPartitionField.value || '').trim();
  partitionField.value = opts.some(function(o) { return o.value === preferred; })
    ? preferred
    : opts[0].value;
});
