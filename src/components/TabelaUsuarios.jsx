import { useState } from 'react';

const usuariosIniciais = [
  { id: '01', nome: 'Rius Sómares', email: 'riu.soares@reescreva.com', status: 'Ativo' },
  { id: '02', nome: 'Juju Marie', email: 'juju.lol@reescreva.com', status: 'Ativo' },
  { id: '03', nome: 'Devandro Lopes', email: 'dev68focas@reescreva.com', status: 'Pendente' },
  { id: '04', nome: 'Nayelen Nenezes', email: 'roberta.santos@reescreva.com', status: 'Ativo' },
  { id: '05', nome: 'Italo Ixtensões', email: 'extensionslover@reescreva.com', status: 'Inativo' },
];

export default function TabelaUsuarios() {
  const [usuarios, setUsuarios] = useState(usuariosIniciais);

  function renderBadge(status) {
    if (status === 'Ativo') {
      return <span className="badge bg-success">Ativo</span>;
    }
    if (status === 'Pendente') {
      return <span className="badge bg-warning text-dark">Pendente</span>;
    }
    return <span className="badge bg-danger">Inativo</span>;
  }

  function handleExcluir(id) {
    setUsuarios(usuarios.filter((usuario) => usuario.id !== id));
  }

  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover table-bordered align-middle">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>E-mail</th>
            <th className="text-center">Status</th>
            <th className="text-center">Ações</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((usuario) => (
            <tr key={usuario.id}>
              <td>{usuario.id}</td>
              <td>{usuario.nome}</td>
              <td>{usuario.email}</td>
              <td className="text-center">{renderBadge(usuario.status)}</td>
              <td className="text-center">
                <button
                  type="button"
                  className="btn-action btn-editar"
                  title="Editar Usuário"
                  onClick={() => alert(`Editando usuário: ${usuario.nome}`)}
                >
                  <i className="bx bx-edit-alt"></i> Editar
                </button>
                <button
                  type="button"
                  className="btn-action btn-excluir"
                  title="Excluir Usuário"
                  onClick={() => handleExcluir(usuario.id)}
                >
                  <i className="bx bx-trash"></i> Excluir
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}