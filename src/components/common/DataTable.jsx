import { Table, Card } from 'antd'

export default function DataTable({ title, columns, dataSource, loading, pagination, rowKey = 'id', onChange }) {
  return (
    <Card title={title}>
      <Table
        columns={columns}
        dataSource={dataSource}
        loading={loading}
        pagination={pagination}
        rowKey={rowKey}
        onChange={onChange}
        scroll={{ x: 'max-content' }}
      />
    </Card>
  )
}