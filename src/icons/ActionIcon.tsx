import React from "react";
import { Delete } from "./Delete";
import { Edit } from "./Edit";
import { Person } from "./Person";
import { Size48 } from "./Size48";
import "./style.css";

export const Box = (): JSX.Element => {
  return (
    <div className="box">
      <div className="group">
        <div className="div">
          <div className="editar-informa-es">
            Editar <br />
            Informações
          </div>

          <div className="rectangle" />

          <Edit className="edit-instance" />
        </div>

        <div className="group-2">
          <div className="group-3">
            <div className="rectangle-2" />

            <div className="excluir-conta">
              Excluir
              <br />
              Conta
            </div>
          </div>

          <Delete className="delete-instance" />
        </div>

        <div className="group-4">
          <div className="group-3">
            <div className="rectangle-2" />

            <div className="editar-filhos">
              Editar <br />
              Filhos
            </div>
          </div>

          <Person className="person-instance" />
        </div>

        <div className="group-5">
          <div className="group-6">
            <div className="rectangle-2" />

            <div className="text-wrapper">Sair</div>
          </div>

          <Size48 className="log-out" />
        </div>
      </div>
    </div>
  );
};
